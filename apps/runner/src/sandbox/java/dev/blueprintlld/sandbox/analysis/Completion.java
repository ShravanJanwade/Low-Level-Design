package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.AnnotationTree;
import com.sun.source.tree.ArrayTypeTree;
import com.sun.source.tree.AssignmentTree;
import com.sun.source.tree.BlockTree;
import com.sun.source.tree.CaseTree;
import com.sun.source.tree.CatchTree;
import com.sun.source.tree.ClassTree;
import com.sun.source.tree.CompilationUnitTree;
import com.sun.source.tree.ErroneousTree;
import com.sun.source.tree.ExpressionStatementTree;
import com.sun.source.tree.ExpressionTree;
import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.ImportTree;
import com.sun.source.tree.InstanceOfTree;
import com.sun.source.tree.IntersectionTypeTree;
import com.sun.source.tree.LambdaExpressionTree;
import com.sun.source.tree.MemberReferenceTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.NewClassTree;
import com.sun.source.tree.ParameterizedTypeTree;
import com.sun.source.tree.ParenthesizedTree;
import com.sun.source.tree.ReturnTree;
import com.sun.source.tree.SwitchExpressionTree;
import com.sun.source.tree.SwitchTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.TypeCastTree;
import com.sun.source.tree.TypeParameterTree;
import com.sun.source.tree.UnionTypeTree;
import com.sun.source.tree.VariableTree;
import com.sun.source.tree.WildcardTree;
import com.sun.source.tree.Scope;
import com.sun.source.util.TreePath;
import java.util.ArrayList;
import java.util.BitSet;
import java.util.Comparator;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Pattern;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.Modifier;
import javax.lang.model.element.PackageElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.element.VariableElement;
import javax.lang.model.type.ArrayType;
import javax.lang.model.type.DeclaredType;
import javax.lang.model.type.ExecutableType;
import javax.lang.model.type.IntersectionType;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.type.TypeVariable;
import javax.lang.model.type.WildcardType;
import javax.lang.model.util.ElementFilter;

/**
 * Code completion: members after a dot, names in scope, importable types with their import,
 * constructors after {@code new} (implementations of the expected type first), annotations,
 * packages in imports, override stubs in a class body and keywords that fit the position.
 *
 * <p>The code at the cursor is usually half typed, so a placeholder identifier and the missing
 * closers ({@code );}) are inserted before parsing; that gives javac a tree to attribute.
 */
final class Completion {
  static final String PLACEHOLDER = "__bp__";
  private static final int MAX_INDEX_ITEMS = 100;

  private static final Pattern IMPORT_LINE = Pattern.compile("^\\s*import\\s+(static\\s+)?[\\w$.\\s]*$");
  private static final Pattern IMPORT_STATIC = Pattern.compile("^\\s*import\\s+static\\b.*");
  private static final Pattern PACKAGE_LINE = Pattern.compile("^\\s*package\\s+[\\w$.\\s]*$");
  private static final Pattern CASE_LABEL = Pattern.compile("^.*\\bcase\\s+(?:[\\w$.]+\\s*,\\s*)*$");

  private static final List<String> PRIMITIVES = List.of("int", "long", "double", "boolean", "char", "byte", "short", "float");
  private static final List<String> STATEMENT_KEYWORDS = List.of(
      "if", "else", "for", "while", "do", "switch", "try", "return", "throw", "break", "continue", "synchronized",
      "assert", "var", "final", "new", "this", "super", "null", "true", "false", "class", "record", "interface",
      "enum");
  private static final List<String> EXPRESSION_KEYWORDS = List.of("new", "this", "super", "null", "true", "false", "switch");
  private static final List<String> MEMBER_KEYWORDS = List.of(
      "public", "private", "protected", "static", "final", "abstract", "synchronized", "transient", "volatile",
      "default", "void", "class", "interface", "enum", "record", "sealed", "non-sealed");
  private static final List<String> TOP_LEVEL_KEYWORDS = List.of(
      "package", "import", "public", "final", "abstract", "class", "interface", "enum", "record", "sealed", "non-sealed");
  private static final Set<String> ALWAYS_SHOWN_JAVA_LANG = Set.of(
      "String", "Integer", "Long", "Double", "Boolean", "Character", "Math", "Object", "System", "StringBuilder",
      "Thread", "Runnable", "Exception", "RuntimeException", "IllegalArgumentException", "IllegalStateException",
      "UnsupportedOperationException", "Comparable", "Iterable", "Override", "Enum", "Record");

  private Completion() {}

  /** Where the cursor sits, as far as text alone can tell. */
  private record Position(String prefix, boolean afterDot, boolean afterColons, boolean afterAt, boolean importLine,
      boolean importStatic, boolean afterNew, boolean caseLabel, int typeArgDepth, boolean parenFollows) {}

  /** The {@code complete} response for the cursor at {@code offset} in {@code path}. */
  static Map<String, Object> complete(Env env, List<SourceFile> files, int release, String path, int offset) {
    SourceFile target = files.stream().filter(f -> f.path().equals(path)).findFirst()
        .orElseThrow(() -> new IllegalArgumentException("No file " + path + " in the request"));
    String text = target.source();
    int cursor = Math.max(0, Math.min(offset, text.length()));
    int prefixStart = Lexer.identifierStart(text, cursor);
    int identEnd = Lexer.identifierEnd(text, cursor);
    Result result = new Result(prefixStart, cursor, identEnd);
    if (Lexer.insideNonCode(text, cursor)) {
      return result.json("none");
    }
    String prefix = text.substring(prefixStart, cursor);
    if (!prefix.isEmpty() && Character.isDigit(prefix.charAt(0))) {
      return result.json("none");
    }
    int before = Lexer.skipWhitespaceBack(text, prefixStart);
    char prev = before > 0 ? text.charAt(before - 1) : '\0';
    boolean afterDot = prev == '.' && !(before >= 2 && text.charAt(before - 2) == '.');
    if (afterDot && numberBefore(text, before - 1)) {
      return result.json("none");
    }
    String lineHead = text.substring(Lexer.lineStart(text, prefixStart), prefixStart);
    if (PACKAGE_LINE.matcher(lineHead).matches()) {
      return packageSuggestion(path, result);
    }
    BitSet nonCode = Lexer.nonCode(text);
    int next = Lexer.skipWhitespace(text, identEnd);
    char nextChar = next < text.length() ? text.charAt(next) : '\0';
    Position position = new Position(prefix, afterDot,
        prev == ':' && before >= 2 && text.charAt(before - 2) == ':',
        prev == '@',
        IMPORT_LINE.matcher(lineHead).matches(),
        IMPORT_STATIC.matcher(lineHead).matches(),
        text.substring(Lexer.identifierStart(text, before), before).equals("new"),
        CASE_LABEL.matcher(lineHead).matches(),
        afterDot || prev == ':' ? 0 : typeArgumentDepth(text, nonCode, before),
        nextChar == '(');

    String head = prefixStart == identEnd ? PLACEHOLDER : "";
    StringBuilder tail = new StringBuilder();
    boolean restBlank = Lexer.restOfLineBlank(text, identEnd);
    if (position.typeArgDepth() > 0) {
      if (restBlank) {
        tail.append(">".repeat(position.typeArgDepth())).append(' ').append(PLACEHOLDER).append("v;");
      }
    } else {
      if (position.afterNew() && nextChar != '(' && nextChar != '<' && nextChar != '[') {
        tail.append("()");
      }
      if (restBlank) {
        tail.append(")".repeat(Lexer.unclosedParens(text, nonCode, identEnd)));
        if (!position.afterAt()) {
          tail.append(position.caseLabel() ? ":" : ";");
        }
      }
    }
    String patched = text.substring(0, identEnd) + head + tail + text.substring(identEnd);
    Session session = env.patched(files, release, Map.of(path, patched)).analyze();
    Session.Unit unit = session.unit(path);
    Collector collector = new Collector(env, session, unit, position, result);
    int pos = Math.max(prefixStart, identEnd + head.length() - 1);
    collector.dispatch(session.pathAt(unit, pos));
    return result.json(null);
  }

  private static boolean numberBefore(String text, int dot) {
    int end = Lexer.skipWhitespaceBack(text, dot);
    int start = Lexer.identifierStart(text, end);
    return end > start && Character.isDigit(text.charAt(start));
  }

  /**
   * How many {@code <} are open when the cursor follows {@code List<} or {@code Map<String, }:
   * the type arguments of a capitalized name. Zero when the cursor isn't inside type arguments.
   */
  static int typeArgumentDepth(String text, BitSet nonCode, int before) {
    int depth = 0;
    int nested = 0;
    for (int i = before - 1; i >= 0; i--) {
      if (nonCode.get(i)) {
        continue;
      }
      char c = text.charAt(i);
      if (c == '>') {
        nested++;
      } else if (c == '<') {
        if (nested > 0) {
          nested--;
          continue;
        }
        int nameEnd = Lexer.skipWhitespaceBack(text, i);
        int nameStart = Lexer.identifierStart(text, nameEnd);
        if (nameEnd == nameStart || !Character.isUpperCase(text.charAt(nameStart))) {
          return 0;
        }
        depth++;
        i = nameStart;
      } else if (!(Lexer.isIdentifierPart(c) || Character.isWhitespace(c) || c == ',' || c == '.' || c == '?'
          || c == '[' || c == ']' || c == '&')) {
        break;
      }
    }
    return depth;
  }

  private static Map<String, Object> packageSuggestion(String path, Result result) {
    int slash = path.lastIndexOf('/');
    if (slash > 0) {
      Item item = new Item(path.substring(0, slash).replace('/', '.'), "module");
      item.detail = "The package that matches this file's folder";
      item.sortText = "00";
      result.add(item);
    }
    return result.json("package");
  }

  /** The response being built: the replace range, the items and whether the list is partial. */
  static final class Result {
    final int replaceStart;
    final int cursor;
    final int replaceEnd;
    final Map<String, Item> items = new LinkedHashMap<>();
    String context = "none";
    boolean incomplete;

    Result(int replaceStart, int cursor, int replaceEnd) {
      this.replaceStart = replaceStart;
      this.cursor = cursor;
      this.replaceEnd = replaceEnd;
    }

    void add(Item item) {
      items.putIfAbsent(item.key(), item);
    }

    Map<String, Object> json(String forcedContext) {
      Map<String, Object> json = new LinkedHashMap<>();
      json.put("status", "ok");
      json.put("context", forcedContext != null ? forcedContext : context);
      json.put("replaceStart", replaceStart);
      json.put("cursor", cursor);
      json.put("replaceEnd", replaceEnd);
      json.put("incomplete", incomplete);
      List<Map<String, Object>> list = new ArrayList<>();
      items.values().forEach(item -> list.add(item.json()));
      json.put("items", list);
      return json;
    }
  }

  /** One suggestion, in the shape the web app maps onto a Monaco completion item. */
  static final class Item {
    final String label;
    final String kind;
    String labelDetail;
    String description;
    String detail;
    String insertText;
    boolean snippet;
    String filterText;
    String sortText = "50";
    List<Edit> edits = List.of();
    String docKey;
    String documentation;
    boolean deprecated;
    boolean hints;

    Item(String label, String kind) {
      this.label = label;
      this.kind = kind;
    }

    String key() {
      return kind + "|" + label + "|" + (labelDetail == null ? "" : labelDetail) + "|" + (description == null ? "" : description);
    }

    Map<String, Object> json() {
      Map<String, Object> json = new LinkedHashMap<>();
      json.put("label", label);
      json.put("kind", kind);
      putIf(json, "labelDetail", labelDetail);
      putIf(json, "description", description);
      putIf(json, "detail", detail);
      json.put("insertText", insertText == null ? label : insertText);
      if (snippet) {
        json.put("snippet", true);
      }
      putIf(json, "filterText", filterText);
      json.put("sortText", sortText);
      if (!edits.isEmpty()) {
        List<Map<String, Object>> list = new ArrayList<>();
        edits.forEach(edit -> list.add(edit.json()));
        json.put("edits", list);
      }
      putIf(json, "docKey", docKey);
      putIf(json, "documentation", documentation);
      if (deprecated) {
        json.put("deprecated", true);
      }
      if (hints) {
        json.put("hints", true);
      }
      return json;
    }

    private static void putIf(Map<String, Object> json, String key, String value) {
      if (value != null && !value.isEmpty()) {
        json.put(key, value);
      }
    }
  }

  private enum TypeFilter {
    ANY, REFERENCE, CLASS, INTERFACE, THROWABLE, ANNOTATION, NEW
  }

  /** A class enclosing the cursor, and whether only its static members are reachable from there. */
  private record ClassLevel(TypeElement type, boolean staticOnly) {}

  /** Gathers the items for one request. */
  private static final class Collector {
    private final Session s;
    private final Session.Unit unit;
    private final Position position;
    private final String prefix;
    private final Result result;
    private final Describer describer;
    private final TypeIndex index;
    private final Imports imports;
    private final Set<String> variables = new HashSet<>();
    private final Set<String> methods = new HashSet<>();
    private final Set<String> types = new HashSet<>();
    private TypeMirror expected;
    private TypeFilter mode = TypeFilter.ANY;

    Collector(Env env, Session session, Session.Unit unit, Position position, Result result) {
      this.s = session;
      this.unit = unit;
      this.position = position;
      this.prefix = position.prefix();
      this.result = result;
      this.describer = new Describer(session, env.docs());
      this.index = env.index(session.release);
      this.imports = new Imports(session, unit);
    }

    void dispatch(TreePath path) {
      Tree leaf = path.getLeaf();
      if (position.typeArgDepth() > 0) {
        result.context = "type";
        typeCompletion(path, TypeFilter.REFERENCE);
        return;
      }
      if (position.afterColons() && leaf instanceof MemberReferenceTree) {
        methodReference(path);
        return;
      }
      if (position.afterDot()) {
        if (leaf instanceof MemberSelectTree) {
          member(path);
        }
        return;
      }
      if (leaf instanceof IdentifierTree) {
        identifier(path);
        return;
      }
      if (leaf instanceof VariableTree variable && inName(path)) {
        variableNames(path, variable);
        return;
      }
      fallback(path);
    }

    // ---- After a dot ----------------------------------------------------------------------

    private void member(TreePath selectPath) {
      result.context = position.importLine() ? "import" : "memberSelect";
      MemberSelectTree select = (MemberSelectTree) selectPath.getLeaf();
      TreePath qualifier = new TreePath(selectPath, select.getExpression());
      Element element = s.trees.getElement(qualifier);
      TypeMirror type = s.trees.getTypeMirror(qualifier);
      Scope scope = scope(selectPath);
      if (element instanceof PackageElement pkg) {
        packageMembers(pkg);
      } else if (element instanceof TypeElement typeElement
          && (select.getExpression() instanceof IdentifierTree || select.getExpression() instanceof MemberSelectTree)) {
        staticMembers(typeElement, scope);
      } else if (type != null && type.getKind() != TypeKind.ERROR && type.getKind() != TypeKind.NONE
          && type.getKind() != TypeKind.PACKAGE) {
        instanceMembers(type, scope);
      }
    }

    private void packageMembers(PackageElement pkg) {
      String name = pkg.getQualifiedName().toString();
      Set<String> subpackages = new TreeSet<>();
      for (String candidate : allPackages()) {
        if (candidate.startsWith(name + ".")) {
          String rest = candidate.substring(name.length() + 1);
          subpackages.add(rest.contains(".") ? rest.substring(0, rest.indexOf('.')) : rest);
        }
      }
      for (String sub : subpackages) {
        Item item = new Item(sub, "module");
        item.detail = name + "." + sub;
        item.sortText = "30" + sub;
        result.add(item);
      }
      try {
        for (Element element : pkg.getEnclosedElements()) {
          if (element instanceof TypeElement type && (type.getModifiers().contains(Modifier.PUBLIC)
              || name.equals(unit.packageName()))) {
            if (unit.test() || !testOnlyPackage(name)) {
              typeItem(type, 20, false);
            }
          }
        }
      } catch (RuntimeException e) {
        // A package javac can't list: offer the subpackages only.
      }
      if (position.importLine()) {
        Item star = new Item("*", "keyword");
        star.detail = "Every type in " + name;
        star.sortText = "90";
        result.add(star);
      }
    }

    private static boolean testOnlyPackage(String name) {
      return name.startsWith("org.junit");
    }

    private void staticMembers(TypeElement type, Scope scope) {
      boolean importing = position.importLine();
      for (Element member : dedupe(allMembers(type))) {
        ElementKind kind = member.getKind();
        if (isTypeKind(kind)) {
          if (accessible(scope, member, type.asType())) {
            typeItem((TypeElement) member, 20, false);
          }
        } else if ((kind == ElementKind.METHOD || kind == ElementKind.FIELD || kind == ElementKind.ENUM_CONSTANT)
            && isStatic(member) && accessible(scope, member, type.asType()) && (!importing || position.importStatic())) {
          memberItem(member, type.asType(), group(member, type));
        }
      }
      if (importing) {
        Item star = new Item("*", "keyword");
        star.detail = position.importStatic() ? "Every static member of " + type.getSimpleName() : "Every nested type";
        star.sortText = "90";
        result.add(star);
      } else {
        keyword("class", "60");
      }
    }

    private void instanceMembers(TypeMirror type, Scope scope) {
      DeclaredType site = declaredSite(type);
      TypeElement receiver = site == null ? null : (TypeElement) site.asElement();
      for (Element member : dedupe(membersOf(type))) {
        ElementKind kind = member.getKind();
        if (!(kind == ElementKind.METHOD || kind == ElementKind.FIELD) || isStatic(member)) {
          continue;
        }
        if (type.getKind() == TypeKind.ARRAY && member.getModifiers().contains(Modifier.PROTECTED)) {
          continue;
        }
        if (!accessible(scope, member, site)) {
          continue;
        }
        memberItem(member, site, receiver == null ? 20 : group(member, receiver));
      }
      if (type.getKind() == TypeKind.ARRAY) {
        Item length = new Item("length", "field");
        length.description = "int";
        length.detail = "Array length";
        length.sortText = "10length";
        result.add(length);
        Item copy = new Item("clone", "method");
        copy.labelDetail = "()";
        copy.description = Printer.SIMPLE.type(type);
        copy.insertText = position.parenFollows() ? "clone" : "clone()";
        copy.sortText = "70clone";
        result.add(copy);
      }
    }

    private void methodReference(TreePath path) {
      result.context = "methodRef";
      MemberReferenceTree reference = (MemberReferenceTree) path.getLeaf();
      TreePath qualifier = new TreePath(path, reference.getQualifierExpression());
      Element element = s.trees.getElement(qualifier);
      TypeMirror type = s.trees.getTypeMirror(qualifier);
      Scope scope = scope(path);
      boolean typeName = element instanceof TypeElement;
      TypeMirror site = typeName ? element.asType() : type;
      if (site == null || site.getKind() == TypeKind.ERROR) {
        return;
      }
      Set<String> names = new TreeSet<>();
      for (Element member : membersOf(site)) {
        if (member.getKind() == ElementKind.METHOD && (typeName || !isStatic(member))
            && accessible(scope, member, declaredSite(site))) {
          names.add(member.getSimpleName().toString());
        }
      }
      for (String name : names) {
        Item item = new Item(name, "method");
        item.sortText = "10" + name;
        result.add(item);
      }
      if (typeName) {
        keyword("new", "20");
      }
    }

    // ---- A plain identifier -----------------------------------------------------------------

    private void identifier(TreePath path) {
      Tree leaf = path.getLeaf();
      TreePath parentPath = path.getParentPath();
      // A bare name as a statement ("not a statement") arrives wrapped in an erroneous tree.
      while (parentPath != null && parentPath.getLeaf() instanceof ErroneousTree) {
        parentPath = parentPath.getParentPath();
      }
      Tree parent = parentPath == null ? null : parentPath.getLeaf();
      if (parent instanceof ImportTree) {
        result.context = "import";
        rootPackages();
        return;
      }
      if (position.afterAt() || (parent instanceof AnnotationTree annotation && annotation.getAnnotationType() == leaf)) {
        result.context = "annotation";
        annotations(path);
        return;
      }
      if (position.caseLabel()) {
        TypeElement enumType = switchEnum(path);
        if (enumType != null) {
          result.context = "case";
          for (Element constant : enumType.getEnclosedElements()) {
            if (constant.getKind() == ElementKind.ENUM_CONSTANT) {
              Item item = new Item(constant.getSimpleName().toString(), "enumMember");
              item.description = enumType.getSimpleName().toString();
              item.sortText = "00" + item.label;
              result.add(item);
            }
          }
          return;
        }
      }
      if (parent instanceof NewClassTree created && created.getIdentifier() == leaf) {
        result.context = "new";
        constructors(parentPath);
        return;
      }
      TypeFilter typePosition = typePosition(path);
      if (typePosition != null) {
        if (memberDeclarationStart(path)) {
          result.context = "member";
          memberContext(path);
        } else {
          result.context = "type";
          typeCompletion(path, typePosition);
        }
        return;
      }
      boolean statement = parent instanceof ExpressionStatementTree;
      result.context = statement ? "statement" : "expression";
      expected = expectedType(path);
      expressions(path, statement);
    }

    private void fallback(TreePath path) {
      for (TreePath p = path; p != null; p = p.getParentPath()) {
        Tree tree = p.getLeaf();
        if (tree instanceof BlockTree || tree instanceof LambdaExpressionTree || tree instanceof CaseTree) {
          result.context = "statement";
          expressions(p, true);
          return;
        }
        if (tree instanceof ClassTree) {
          result.context = "member";
          memberContext(p);
          return;
        }
        if (tree instanceof CompilationUnitTree) {
          result.context = "toplevel";
          for (String keyword : TOP_LEVEL_KEYWORDS) {
            keyword(keyword, "50");
          }
          return;
        }
      }
    }

    private void expressions(TreePath path, boolean statement) {
      Scope scope = scope(path);
      locals(scope);
      List<ClassLevel> chain = classChain(path);
      classMembers(chain, scope);
      staticImports();
      typesInScope(TypeFilter.ANY);
      indexTypes(TypeFilter.ANY);
      junitStatics();
      for (String keyword : statement ? STATEMENT_KEYWORDS : EXPRESSION_KEYWORDS) {
        keyword(keyword, "55");
      }
      for (String primitive : PRIMITIVES) {
        keyword(primitive, "56");
      }
    }

    private void memberContext(TreePath path) {
      TreePath classPath = path;
      while (classPath != null && !(classPath.getLeaf() instanceof ClassTree)) {
        classPath = classPath.getParentPath();
      }
      typesInScope(TypeFilter.ANY);
      indexTypes(TypeFilter.ANY);
      for (String keyword : MEMBER_KEYWORDS) {
        keyword(keyword, "45");
      }
      for (String primitive : PRIMITIVES) {
        keyword(primitive, "46");
      }
      if (classPath != null && s.trees.getElement(classPath) instanceof TypeElement type) {
        for (ClassLevel level : classChain(classPath)) {
          memberTypes(level.type());
        }
        overrides(type);
      }
    }

    private void typeCompletion(TreePath path, TypeFilter filter) {
      for (ClassLevel level : classChain(path)) {
        memberTypes(level.type());
      }
      Scope scope = scope(path);
      if (scope != null) {
        for (Scope sc = scope; sc != null; sc = sc.getEnclosingScope()) {
          for (Element element : localElements(sc)) {
            if (element instanceof TypeElement type && accepts(filter, type)) {
              typeItem(type, 38, false);
            }
          }
        }
      }
      typesInScope(filter);
      indexTypes(filter);
      if (filter == TypeFilter.ANY) {
        Tree parent = path.getParentPath() == null ? null : path.getParentPath().getLeaf();
        for (String primitive : PRIMITIVES) {
          keyword(primitive, "36");
        }
        if (parent instanceof MethodTree) {
          keyword("void", "36");
        }
        if (parent instanceof VariableTree variable && variable.getModifiers().getFlags().isEmpty()
            && path.getParentPath().getParentPath() != null
            && path.getParentPath().getParentPath().getLeaf() instanceof BlockTree) {
          keyword("var", "36");
          keyword("final", "37");
        }
      }
    }

    // ---- Candidates -------------------------------------------------------------------------

    private void locals(Scope scope) {
      for (Scope sc = scope; sc != null; sc = sc.getEnclosingScope()) {
        for (Element element : localElements(sc)) {
          switch (element.getKind()) {
            case LOCAL_VARIABLE, PARAMETER, EXCEPTION_PARAMETER, RESOURCE_VARIABLE, BINDING_VARIABLE -> {
              String name = element.getSimpleName().toString();
              if (usable(name) && variables.add(name)) {
                variableItem((VariableElement) element);
              }
            }
            case CLASS, INTERFACE, ENUM, RECORD -> {
              if (element.getEnclosingElement() != null && !(element.getEnclosingElement() instanceof PackageElement)
                  && !(element.getEnclosingElement() instanceof TypeElement)) {
                typeItem((TypeElement) element, 38, false);
              }
            }
            default -> {
              // Fields and methods come from the enclosing classes.
            }
          }
        }
      }
    }

    private void classMembers(List<ClassLevel> chain, Scope scope) {
      for (int i = 0; i < chain.size(); i++) {
        ClassLevel level = chain.get(i);
        for (Element member : dedupe(allMembers(level.type()))) {
          ElementKind kind = member.getKind();
          if (kind == ElementKind.METHOD || kind == ElementKind.FIELD || kind == ElementKind.ENUM_CONSTANT) {
            if ((level.staticOnly() && !isStatic(member)) || !accessible(scope, member, level.type().asType())) {
              continue;
            }
            String name = member.getSimpleName().toString();
            if (kind != ElementKind.METHOD && !variables.add(name)) {
              continue;
            }
            int group = member.getEnclosingElement().equals(level.type()) ? (i == 0 ? 20 : 25)
                : isObject(member.getEnclosingElement()) ? 70 : 30;
            memberItem(member, level.type().asType(), group);
          } else if (isTypeKind(kind) && accessible(scope, member, level.type().asType())) {
            typeItem((TypeElement) member, 38, false);
          }
        }
      }
    }

    private void memberTypes(TypeElement type) {
      for (Element member : allMembers(type)) {
        if (isTypeKind(member.getKind())) {
          typeItem((TypeElement) member, 38, false);
        }
      }
    }

    private void staticImports() {
      for (ImportTree tree : unit.tree().getImports()) {
        if (!tree.isStatic() || !(tree.getQualifiedIdentifier() instanceof MemberSelectTree select)) {
          continue;
        }
        TypeElement owner = s.elements.getTypeElement(select.getExpression().toString());
        if (owner == null) {
          continue;
        }
        String member = select.getIdentifier().toString();
        for (Element element : dedupe(allMembers(owner))) {
          ElementKind kind = element.getKind();
          if ((kind == ElementKind.METHOD || kind == ElementKind.FIELD || kind == ElementKind.ENUM_CONSTANT)
              && isStatic(element) && !element.getModifiers().contains(Modifier.PRIVATE)
              && (member.equals("*") || element.getSimpleName().contentEquals(member))) {
            if (kind == ElementKind.METHOD || variables.add(element.getSimpleName().toString())) {
              memberItem(element, owner.asType(), 32);
            }
          }
        }
      }
    }

    /** Types usable by simple name without a new import. */
    private void typesInScope(TypeFilter filter) {
      for (TypeElement type : s.workspaceTypes()) {
        if (type.getEnclosingElement() instanceof PackageElement p && p.getQualifiedName().contentEquals(unit.packageName())
            && accepts(filter, type)) {
          typeItem(type, 40, false);
        }
      }
      for (ImportTree tree : unit.tree().getImports()) {
        if (tree.isStatic()) {
          continue;
        }
        String name = tree.getQualifiedIdentifier().toString();
        if (name.endsWith(".*")) {
          PackageElement pkg = s.elements.getPackageElement(name.substring(0, name.length() - 2));
          if (pkg != null) {
            for (Element element : safeEnclosed(pkg)) {
              if (element instanceof TypeElement type && type.getModifiers().contains(Modifier.PUBLIC) && accepts(filter, type)) {
                typeItem(type, 42, false);
              }
            }
          }
        } else {
          TypeElement type = s.elements.getTypeElement(name);
          if (type != null && accepts(filter, type)) {
            typeItem(type, 40, false);
          }
        }
      }
      for (TypeIndex.Entry entry : index.inPackage("java.lang", unit.test())) {
        boolean shown = ALWAYS_SHOWN_JAVA_LANG.contains(entry.simpleName()) || (!prefix.isEmpty() && matchQuality(entry.simpleName(), prefix) >= 0);
        if (shown && accepts(filter, entry)) {
          indexTypeItem(entry, 41);
        }
      }
    }

    /** Importable types that aren't in scope yet: each item adds its import. */
    private void indexTypes(TypeFilter filter) {
      if (prefix.isEmpty()) {
        result.incomplete = true;
        return;
      }
      record Match(TypeIndex.Entry entry, int quality) {}
      List<Match> matches = new ArrayList<>();
      for (TypeIndex.Entry entry : index.entries()) {
        if (!entry.visibleIn(unit.test()) || types.contains(entry.qualifiedName()) || entry.packageName().equals("java.lang")
            || !accepts(filter, entry)) {
          continue;
        }
        int quality = matchQuality(entry.simpleName(), prefix);
        if (quality >= 0) {
          matches.add(new Match(entry, quality));
        }
      }
      matches.sort(Comparator.comparingInt(Match::quality).thenComparingInt(m -> m.entry().rank())
          .thenComparingInt(m -> m.entry().simpleName().length()));
      if (matches.size() > MAX_INDEX_ITEMS) {
        result.incomplete = true;
        matches = matches.subList(0, MAX_INDEX_ITEMS);
      }
      for (Match match : matches) {
        indexTypeItem(match.entry(), 60);
      }
      for (TypeElement type : s.workspaceTypes()) {
        if (type.getEnclosingElement() instanceof PackageElement p && !p.getQualifiedName().contentEquals(unit.packageName())
            && type.getModifiers().contains(Modifier.PUBLIC) && accepts(filter, type)
            && matchQuality(type.getSimpleName().toString(), prefix) >= 0) {
          typeItem(type, 50, true);
        }
      }
    }

    /** In a test file, the JUnit assertions, each with its static import. */
    private void junitStatics() {
      if (!unit.test() || prefix.length() < 2) {
        return;
      }
      for (String ownerName : List.of("org.junit.jupiter.api.Assertions", "org.junit.jupiter.api.Assumptions")) {
        TypeElement owner = s.elements.getTypeElement(ownerName);
        if (owner == null) {
          continue;
        }
        Set<String> seen = new HashSet<>();
        for (ExecutableElement method : ElementFilter.methodsIn(owner.getEnclosedElements())) {
          String name = method.getSimpleName().toString();
          if (!isStatic(method) || !method.getModifiers().contains(Modifier.PUBLIC) || methods.contains(name + "#static")
              || matchQuality(name, prefix) < 0 || !seen.add(name) || imports.staticallyImported(ownerName, name)) {
            continue;
          }
          Imports fork = imports.fork();
          fork.importStatic(ownerName, name);
          Item item = new Item(name, "method");
          item.labelDetail = "(…)";
          item.description = owner.getSimpleName().toString();
          item.detail = "Adds import static " + ownerName + "." + name;
          item.insertText = position.parenFollows() ? name : name + "($0)";
          item.snippet = !position.parenFollows();
          item.hints = !position.parenFollows();
          item.sortText = "15" + name;
          item.edits = fork.edits();
          item.docKey = describer.key(method);
          result.add(item);
        }
      }
    }

    private void annotations(TreePath path) {
      mode = TypeFilter.ANNOTATION;
      for (ClassLevel level : classChain(path)) {
        memberTypes(level.type());
      }
      typesInScope(TypeFilter.ANNOTATION);
      for (TypeIndex.Entry entry : index.entries()) {
        if (entry.kind().equals("annotation") && entry.visibleIn(unit.test()) && !types.contains(entry.qualifiedName())) {
          indexTypeItem(entry, entry.packageName().equals("java.lang") ? 20 : 30);
        }
      }
    }

    private void constructors(TreePath newPath) {
      mode = TypeFilter.NEW;
      expected = expectedType(newPath);
      if (expected instanceof DeclaredType declared && declared.asElement() instanceof TypeElement wanted) {
        String wantedName = wanted.getQualifiedName().toString();
        TypeMirror erasedWanted = s.types.erasure(expected);
        for (TypeElement type : s.workspaceTypes()) {
          if (concrete(type) && s.types.isSubtype(s.types.erasure(type.asType()), erasedWanted)
              && matchQuality(type.getSimpleName().toString(), prefix) >= 0) {
            typeItem(type, 2, needsImport(type));
          }
        }
        for (TypeIndex.Entry entry : index.entries()) {
          if (entry.visibleIn(unit.test()) && entry.concreteClass()
              && (entry.qualifiedName().equals(wantedName) || entry.supertypes().contains(wantedName))
              && (prefix.isEmpty() || matchQuality(entry.simpleName(), prefix) >= 0)) {
            indexTypeItem(entry, 3);
          }
        }
        if (!concrete(wanted)) {
          typeItem(wanted, 4, needsImport(wanted));
        }
      }
      for (ClassLevel level : classChain(newPath)) {
        memberTypes(level.type());
      }
      typesInScope(TypeFilter.NEW);
      indexTypes(TypeFilter.NEW);
    }

    private void overrides(TypeElement type) {
      if (type.getKind() == ElementKind.INTERFACE || type.getKind() == ElementKind.ANNOTATION_TYPE) {
        return;
      }
      Set<String> done = new HashSet<>();
      for (Element member : dedupe(allMembers(type))) {
        if (!(member instanceof ExecutableElement method) || member.getKind() != ElementKind.METHOD
            || member.getEnclosingElement().equals(type)) {
          continue;
        }
        Set<Modifier> modifiers = method.getModifiers();
        if (modifiers.contains(Modifier.STATIC) || modifiers.contains(Modifier.FINAL) || modifiers.contains(Modifier.PRIVATE)) {
          continue;
        }
        if (!modifiers.contains(Modifier.PUBLIC) && !modifiers.contains(Modifier.PROTECTED)
            && !samePackage(method.getEnclosingElement(), type)) {
          continue;
        }
        if (isObject(method.getEnclosingElement()) && Set.of("wait", "notify", "notifyAll", "getClass", "finalize", "clone")
            .contains(method.getSimpleName().toString())) {
          continue;
        }
        if (!done.add(method.getSimpleName() + method.getParameters().toString())) {
          continue;
        }
        Imports fork = imports.fork();
        ExecutableType memberType = describer.asMember(type.asType(), method);
        List<String> names = describer.paramNames(method);
        boolean implement = modifiers.contains(Modifier.ABSTRACT);
        boolean callSuper = !implement && method.getEnclosingElement().getKind() != ElementKind.INTERFACE;
        Item item = new Item(method.getSimpleName().toString(), "method");
        item.labelDetail = "(" + Printer.SIMPLE.parameters(method, memberType, names) + ")";
        item.description = (implement ? "Implement " : "Override ") + method.getEnclosingElement().getSimpleName();
        item.detail = (implement ? "Implements " : "Overrides ") + Printer.nestedName((TypeElement) method.getEnclosingElement())
            + "." + method.getSimpleName();
        item.insertText = Stubs.method(method, memberType, names, fork.printer(), callSuper, "\t", true);
        item.snippet = true;
        item.filterText = method.getSimpleName().toString();
        item.sortText = (implement ? "05" : "08") + method.getSimpleName();
        item.edits = fork.edits();
        item.docKey = describer.key(method);
        result.add(item);
      }
    }

    private void rootPackages() {
      Set<String> roots = new TreeSet<>();
      for (String pkg : allPackages()) {
        if (!unit.test() && testOnlyPackage(pkg)) {
          continue;
        }
        roots.add(pkg.contains(".") ? pkg.substring(0, pkg.indexOf('.')) : pkg);
      }
      for (String root : roots) {
        Item item = new Item(root, "module");
        item.sortText = "30" + root;
        result.add(item);
      }
    }

    private void variableNames(TreePath path, VariableTree variable) {
      result.context = "name";
      TypeMirror type = s.trees.getTypeMirror(path);
      if (type == null || type.getKind() == TypeKind.ERROR) {
        return;
      }
      int rank = 0;
      for (String name : suggestNames(type)) {
        if (usable(name) && !SourceVersion.isKeyword(name)) {
          Item item = new Item(name, "variable");
          item.sortText = "0" + rank++ + name;
          result.add(item);
        }
      }
    }

    private List<String> suggestNames(TypeMirror type) {
      Set<String> names = new java.util.LinkedHashSet<>();
      if (type instanceof ArrayType array) {
        String element = baseName(array.getComponentType());
        if (element != null) {
          names.add(plural(element));
        }
      } else if (type instanceof DeclaredType declared && declared.asElement() instanceof TypeElement element) {
        String simple = element.getSimpleName().toString();
        List<? extends TypeMirror> args = declared.getTypeArguments();
        boolean collection = Set.of("List", "Set", "Collection", "Queue", "Deque", "Iterable", "Stream", "SortedSet",
            "NavigableSet", "BlockingQueue").contains(simple);
        if (collection && args.size() == 1 && baseName(args.get(0)) != null) {
          names.add(plural(baseName(args.get(0))));
        } else if (simple.endsWith("Map") && args.size() == 2 && baseName(args.get(1)) != null) {
          names.add(plural(baseName(args.get(1))));
        } else if (simple.equals("Optional") && args.size() == 1 && baseName(args.get(0)) != null) {
          names.add(baseName(args.get(0)));
        }
        names.add(decapitalize(simple));
        String[] words = simple.split("(?=[A-Z])");
        if (words.length > 1) {
          names.add(decapitalize(words[words.length - 1]));
        }
      }
      names.removeIf(name -> name.isEmpty() || variables.contains(name));
      return new ArrayList<>(names);
    }

    private static String baseName(TypeMirror type) {
      if (type instanceof DeclaredType declared) {
        return decapitalize(declared.asElement().getSimpleName().toString());
      }
      if (type instanceof WildcardType wildcard && wildcard.getExtendsBound() != null) {
        return baseName(wildcard.getExtendsBound());
      }
      return null;
    }

    private static String decapitalize(String name) {
      if (name.isEmpty()) {
        return name;
      }
      int upper = 0;
      while (upper < name.length() && Character.isUpperCase(name.charAt(upper))) {
        upper++;
      }
      if (upper > 1 && upper < name.length()) {
        upper--;
      }
      return name.substring(0, upper).toLowerCase(Locale.ROOT) + name.substring(upper);
    }

    private static String plural(String word) {
      if (word.endsWith("s") || word.endsWith("x") || word.endsWith("ch") || word.endsWith("sh")) {
        return word + "es";
      }
      if (word.length() > 1 && word.endsWith("y") && "aeiou".indexOf(word.charAt(word.length() - 2)) < 0) {
        return word.substring(0, word.length() - 1) + "ies";
      }
      return word + "s";
    }

    // ---- Items ------------------------------------------------------------------------------

    private void memberItem(Element member, TypeMirror site, int group) {
      String name = member.getSimpleName().toString();
      Item item;
      if (member instanceof ExecutableElement method) {
        ExecutableType type = describer.asMember(site, method);
        List<String> names = describer.paramNames(method);
        String params = Printer.SIMPLE.parameters(method, type, names);
        String key = name + "(" + params + ")";
        if (!methods.add(key)) {
          return;
        }
        if (isStatic(method)) {
          methods.add(name + "#static");
        }
        item = new Item(name, "method");
        item.labelDetail = "(" + params + ")";
        item.description = Printer.SIMPLE.type(type.getReturnType());
        boolean hasParams = !method.getParameters().isEmpty();
        if (position.importLine() || position.parenFollows()) {
          item.insertText = name;
        } else if (hasParams) {
          item.insertText = name + "($0)";
          item.snippet = true;
          item.hints = true;
        } else {
          item.insertText = name + "()";
        }
        if (expected != null && assignable(type.getReturnType())) {
          group = Math.min(group, 3);
        }
      } else {
        VariableElement field = (VariableElement) member;
        TypeMirror type = describer.asMember(site, field);
        boolean constant = isStatic(field) && field.getModifiers().contains(Modifier.FINAL);
        item = new Item(name, member.getKind() == ElementKind.ENUM_CONSTANT ? "enumMember" : constant ? "constant" : "field");
        item.description = Printer.SIMPLE.type(type);
        if (expected != null && assignable(type)) {
          group = Math.min(group, 2);
        }
      }
      if (member.getEnclosingElement() instanceof TypeElement owner) {
        item.detail = Printer.nestedName(owner);
      }
      item.sortText = String.format("%02d", group) + name;
      item.deprecated = s.elements.isDeprecated(member);
      documentation(item, member);
      result.add(item);
    }

    private void variableItem(VariableElement variable) {
      Item item = new Item(variable.getSimpleName().toString(), "variable");
      item.description = Printer.SIMPLE.type(variable.asType());
      item.detail = variable.getKind() == ElementKind.PARAMETER ? "Parameter" : "Local variable";
      item.sortText = (expected != null && assignable(variable.asType()) ? "01" : "10") + item.label;
      result.add(item);
    }

    private void typeItem(TypeElement type, int group, boolean withImport) {
      String qualified = type.getQualifiedName().toString();
      if (!types.add(qualified.isEmpty() ? type.toString() : qualified) || !accepts(mode, type)) {
        return;
      }
      if (type.getSimpleName().contentEquals(PLACEHOLDER) || type.getSimpleName().isEmpty()) {
        return;
      }
      Item item = new Item(type.getSimpleName().toString(), kindOf(type.getKind()));
      Element owner = type.getEnclosingElement();
      item.description = owner instanceof TypeElement t ? Printer.nestedName(t)
          : owner instanceof PackageElement p ? p.getQualifiedName().toString() : "";
      item.sortText = String.format("%02d", group) + item.label;
      item.deprecated = s.elements.isDeprecated(type);
      String written = type.getSimpleName().toString();
      if (withImport) {
        Imports fork = imports.fork();
        written = fork.name(type);
        item.edits = fork.edits();
      }
      item.insertText = written;
      if (mode == TypeFilter.NEW) {
        constructorInsert(item, type, written);
      } else if (mode == TypeFilter.ANNOTATION) {
        annotationInsert(item, type, written);
      }
      documentation(item, type);
      result.add(item);
    }

    private void indexTypeItem(TypeIndex.Entry entry, int group) {
      if (!types.add(entry.qualifiedName())) {
        return;
      }
      Item item = new Item(entry.simpleName(), entry.kind().equals("annotation") ? "interface" : entry.kind());
      item.description = entry.packageName();
      item.sortText = String.format("%02d%02d", group, Math.min(entry.rank(), 99)) + entry.simpleName();
      item.deprecated = entry.deprecated();
      Imports fork = imports.fork();
      String written = fork.name(entry.qualifiedName(), entry.packageName());
      item.edits = fork.edits();
      if (!item.edits.isEmpty()) {
        item.detail = "Adds import " + entry.qualifiedName();
      }
      item.insertText = written;
      item.docKey = entry.qualifiedName();
      if (mode == TypeFilter.NEW || mode == TypeFilter.ANNOTATION) {
        TypeElement type = s.elements.getTypeElement(entry.qualifiedName());
        if (type != null) {
          if (mode == TypeFilter.NEW) {
            constructorInsert(item, type, written);
          } else {
            annotationInsert(item, type, written);
          }
        }
      }
      result.add(item);
    }

    private void constructorInsert(Item item, TypeElement type, String written) {
      String name = Stubs.escape(written, true);
      String diamond = type.getTypeParameters().isEmpty() ? "" : "<>";
      if (!concrete(type)) {
        item.insertText = name + diamond + "() {\n\t$0\n}";
        item.snippet = true;
        item.labelDetail = "() {…}";
        return;
      }
      boolean withParams = false;
      for (ExecutableElement constructor : ElementFilter.constructorsIn(type.getEnclosedElements())) {
        if (!constructor.getParameters().isEmpty() && !constructor.getModifiers().contains(Modifier.PRIVATE)) {
          withParams = true;
        }
      }
      item.labelDetail = diamond + "()";
      if (position.parenFollows()) {
        item.insertText = name + diamond;
      } else if (withParams) {
        item.insertText = name + diamond + "($0)";
        item.hints = true;
      } else {
        item.insertText = name + diamond + "()";
      }
      item.snippet = true;
    }

    private void annotationInsert(Item item, TypeElement type, String written) {
      for (ExecutableElement element : ElementFilter.methodsIn(type.getEnclosedElements())) {
        if (element.getSimpleName().contentEquals("value") && element.getDefaultValue() == null) {
          boolean text = element.getReturnType().toString().equals("java.lang.String");
          item.insertText = Stubs.escape(written, true) + (text ? "(\"$0\")" : "($0)");
          item.snippet = true;
          return;
        }
      }
    }

    private void keyword(String keyword, String group) {
      Item item = new Item(keyword, "keyword");
      item.sortText = group + keyword;
      result.add(item);
    }

    private void documentation(Item item, Element element) {
      if (s.declaration(element) != null) {
        String doc = describer.ownDoc(element);
        if (!doc.isBlank()) {
          item.documentation = doc;
        }
      } else {
        item.docKey = describer.key(element);
      }
    }

    // ---- Context helpers --------------------------------------------------------------------

    /** Which kinds of type fit where the identifier sits, or null when it's not a type position. */
    private TypeFilter typePosition(TreePath path) {
      Tree leaf = path.getLeaf();
      TreePath parentPath = path.getParentPath();
      Tree parent = parentPath == null ? null : parentPath.getLeaf();
      if (parent instanceof VariableTree variable && variable.getType() == leaf) {
        Tree grand = parentPath.getParentPath() == null ? null : parentPath.getParentPath().getLeaf();
        return grand instanceof CatchTree ? TypeFilter.THROWABLE : TypeFilter.ANY;
      }
      if (parent instanceof MethodTree method) {
        if (method.getReturnType() == leaf) {
          return TypeFilter.ANY;
        }
        if (method.getThrows().contains(leaf)) {
          return TypeFilter.THROWABLE;
        }
      }
      if (parent instanceof ClassTree c) {
        if (c.getExtendsClause() == leaf) {
          return c.getKind() == Tree.Kind.INTERFACE ? TypeFilter.INTERFACE : TypeFilter.CLASS;
        }
        if (c.getImplementsClause().contains(leaf)) {
          return TypeFilter.INTERFACE;
        }
      }
      if (parent instanceof ParameterizedTypeTree || parent instanceof ArrayTypeTree || parent instanceof TypeParameterTree
          || parent instanceof WildcardTree || parent instanceof IntersectionTypeTree) {
        return TypeFilter.REFERENCE;
      }
      if (parent instanceof UnionTypeTree) {
        return TypeFilter.THROWABLE;
      }
      if (parent instanceof TypeCastTree cast && cast.getType() == leaf) {
        return TypeFilter.ANY;
      }
      if (parent instanceof InstanceOfTree instanceOf && instanceOf.getType() == leaf) {
        return TypeFilter.REFERENCE;
      }
      return null;
    }

    /** A field or method declaration in a class body with only a half-typed first word so far. */
    private boolean memberDeclarationStart(TreePath path) {
      TreePath parentPath = path.getParentPath();
      if (parentPath == null || parentPath.getParentPath() == null
          || !(parentPath.getParentPath().getLeaf() instanceof ClassTree)) {
        return false;
      }
      Tree parent = parentPath.getLeaf();
      if (parent instanceof VariableTree variable) {
        return variable.getModifiers().getFlags().isEmpty() && variable.getModifiers().getAnnotations().isEmpty()
            && (variable.getName().contentEquals("<error>") || variable.getName().toString().startsWith(PLACEHOLDER));
      }
      return false;
    }

    private boolean inName(TreePath path) {
      int[] range = s.nameRange(unit, path);
      return range != null && range[0] <= result.cursor && result.cursor <= range[1] + PLACEHOLDER.length();
    }

    private TypeMirror expectedType(TreePath path) {
      Tree child = path.getLeaf();
      TreePath parentPath = path.getParentPath();
      while (parentPath != null && parentPath.getLeaf() instanceof ParenthesizedTree) {
        child = parentPath.getLeaf();
        parentPath = parentPath.getParentPath();
      }
      if (parentPath == null) {
        return null;
      }
      Tree parent = parentPath.getLeaf();
      TypeMirror type = null;
      if (parent instanceof VariableTree variable && variable.getInitializer() == child) {
        type = s.trees.getTypeMirror(parentPath);
      } else if (parent instanceof AssignmentTree assignment && assignment.getExpression() == child) {
        type = s.trees.getTypeMirror(new TreePath(parentPath, assignment.getVariable()));
      } else if (parent instanceof ReturnTree) {
        for (TreePath p = parentPath; p != null; p = p.getParentPath()) {
          if (p.getLeaf() instanceof LambdaExpressionTree) {
            return null;
          }
          if (p.getLeaf() instanceof MethodTree && s.trees.getElement(p) instanceof ExecutableElement method) {
            type = method.getReturnType();
            break;
          }
        }
      }
      return type == null || type.getKind() == TypeKind.ERROR || type.getKind() == TypeKind.VOID
          || type.getKind() == TypeKind.NONE ? null : type;
    }

    private boolean assignable(TypeMirror type) {
      try {
        return type != null && expected != null && type.getKind() != TypeKind.ERROR && s.types.isAssignable(type, expected);
      } catch (RuntimeException e) {
        return false;
      }
    }

    private TypeElement switchEnum(TreePath path) {
      for (TreePath p = path; p != null; p = p.getParentPath()) {
        ExpressionTree selector = null;
        if (p.getLeaf() instanceof SwitchTree sw) {
          selector = sw.getExpression();
        } else if (p.getLeaf() instanceof SwitchExpressionTree sw) {
          selector = sw.getExpression();
        }
        if (selector != null) {
          TypeMirror type = s.trees.getTypeMirror(new TreePath(p, selector));
          if (type instanceof DeclaredType declared && declared.asElement().getKind() == ElementKind.ENUM) {
            return (TypeElement) declared.asElement();
          }
          return null;
        }
      }
      return null;
    }

    private List<ClassLevel> classChain(TreePath path) {
      List<ClassLevel> chain = new ArrayList<>();
      boolean staticOnly = false;
      for (TreePath p = path; p != null; p = p.getParentPath()) {
        Tree tree = p.getLeaf();
        Tree parent = p.getParentPath() == null ? null : p.getParentPath().getLeaf();
        if (tree instanceof MethodTree method && method.getModifiers().getFlags().contains(Modifier.STATIC)) {
          staticOnly = true;
        } else if (tree instanceof BlockTree block && block.isStatic() && parent instanceof ClassTree) {
          staticOnly = true;
        } else if (tree instanceof VariableTree variable && parent instanceof ClassTree
            && variable.getModifiers().getFlags().contains(Modifier.STATIC)) {
          staticOnly = true;
        } else if (tree instanceof ClassTree c) {
          if (s.trees.getElement(p) instanceof TypeElement type) {
            chain.add(new ClassLevel(type, staticOnly));
          }
          staticOnly = staticOnly || c.getModifiers().getFlags().contains(Modifier.STATIC)
              || c.getKind() != Tree.Kind.CLASS || parent instanceof CompilationUnitTree;
        }
      }
      return chain;
    }

    private Scope scope(TreePath path) {
      try {
        return s.trees.getScope(path);
      } catch (RuntimeException e) {
        return null;
      }
    }

    private boolean accessible(Scope scope, Element member, TypeMirror site) {
      boolean isPublic = member.getModifiers().contains(Modifier.PUBLIC);
      if (scope == null || !(site instanceof DeclaredType declared)) {
        return isPublic;
      }
      try {
        return s.trees.isAccessible(scope, member, declared);
      } catch (RuntimeException e) {
        return isPublic;
      }
    }

    private List<? extends Element> allMembers(TypeElement type) {
      try {
        return s.elements.getAllMembers(type);
      } catch (RuntimeException e) {
        return List.of();
      }
    }

    private List<Element> membersOf(TypeMirror type) {
      List<Element> members = new ArrayList<>();
      switch (type.getKind()) {
        case DECLARED -> members.addAll(allMembers((TypeElement) ((DeclaredType) type).asElement()));
        case ARRAY -> {
          TypeElement object = s.elements.getTypeElement("java.lang.Object");
          if (object != null) {
            members.addAll(allMembers(object));
          }
        }
        case TYPEVAR -> members.addAll(membersOf(((TypeVariable) type).getUpperBound()));
        case INTERSECTION -> ((IntersectionType) type).getBounds().forEach(bound -> members.addAll(membersOf(bound)));
        case WILDCARD -> {
          TypeMirror bound = ((WildcardType) type).getExtendsBound();
          if (bound != null) {
            members.addAll(membersOf(bound));
          }
        }
        default -> {
          // Primitives and errors have no members.
        }
      }
      return members;
    }

    private DeclaredType declaredSite(TypeMirror type) {
      return switch (type.getKind()) {
        case DECLARED -> (DeclaredType) type;
        case TYPEVAR -> declaredSite(((TypeVariable) type).getUpperBound());
        case INTERSECTION -> ((IntersectionType) type).getBounds().isEmpty() ? null
            : declaredSite(((IntersectionType) type).getBounds().get(0));
        case WILDCARD -> ((WildcardType) type).getExtendsBound() == null ? null
            : declaredSite(((WildcardType) type).getExtendsBound());
        default -> null;
      };
    }

    /** Overridden methods and hidden fields collapse to the most specific declaration. */
    private List<Element> dedupe(List<? extends Element> members) {
      Map<String, Element> chosen = new LinkedHashMap<>();
      for (Element member : members) {
        String key = member.getKind() + ":" + member.getSimpleName();
        if (member instanceof ExecutableElement method) {
          List<String> params = new ArrayList<>();
          method.getParameters().forEach(p -> params.add(s.types.erasure(p.asType()).toString()));
          key += params;
        }
        Element prior = chosen.get(key);
        if (prior == null || moreSpecific(member, prior)) {
          chosen.put(key, member);
        }
      }
      return new ArrayList<>(chosen.values());
    }

    private boolean moreSpecific(Element a, Element b) {
      if (!(a.getEnclosingElement() instanceof TypeElement ta) || !(b.getEnclosingElement() instanceof TypeElement tb)
          || ta.equals(tb)) {
        return false;
      }
      try {
        return s.types.isSubtype(s.types.erasure(ta.asType()), s.types.erasure(tb.asType()));
      } catch (RuntimeException e) {
        return false;
      }
    }

    private int group(Element member, TypeElement receiver) {
      if (member.getEnclosingElement().equals(receiver)) {
        return 10;
      }
      return isObject(member.getEnclosingElement()) ? 70 : 20;
    }

    private boolean accepts(TypeFilter filter, TypeElement type) {
      ElementKind kind = type.getKind();
      return switch (filter) {
        case ANY, REFERENCE -> true;
        case CLASS -> kind == ElementKind.CLASS;
        case INTERFACE -> kind == ElementKind.INTERFACE;
        case ANNOTATION -> kind == ElementKind.ANNOTATION_TYPE;
        case NEW -> kind == ElementKind.CLASS || kind == ElementKind.INTERFACE || kind == ElementKind.RECORD;
        case THROWABLE -> {
          TypeElement throwable = s.elements.getTypeElement("java.lang.Throwable");
          yield throwable != null && s.types.isSubtype(s.types.erasure(type.asType()), s.types.erasure(throwable.asType()));
        }
      };
    }

    private static boolean accepts(TypeFilter filter, TypeIndex.Entry entry) {
      return switch (filter) {
        case ANY, REFERENCE -> !entry.kind().equals("annotation");
        case CLASS -> entry.kind().equals("class");
        case INTERFACE -> entry.kind().equals("interface");
        case ANNOTATION -> entry.kind().equals("annotation");
        case NEW -> entry.kind().equals("class") || entry.kind().equals("interface") || entry.kind().equals("record");
        case THROWABLE -> entry.throwable();
      };
    }

    private boolean needsImport(TypeElement type) {
      return type.getEnclosingElement() instanceof PackageElement p && !p.getQualifiedName().contentEquals(unit.packageName());
    }

    private boolean concrete(TypeElement type) {
      return (type.getKind() == ElementKind.CLASS || type.getKind() == ElementKind.RECORD)
          && !type.getModifiers().contains(Modifier.ABSTRACT);
    }

    private static boolean samePackage(Element a, Element b) {
      return packageOf(a).equals(packageOf(b));
    }

    private static String packageOf(Element element) {
      Element e = element;
      while (e != null && !(e instanceof PackageElement)) {
        e = e.getEnclosingElement();
      }
      return e == null ? "" : ((PackageElement) e).getQualifiedName().toString();
    }

    private Set<String> allPackages() {
      Set<String> all = new TreeSet<>(index.packages());
      for (Session.Unit other : s.units.values()) {
        String pkg = other.packageName();
        while (!pkg.isEmpty()) {
          all.add(pkg);
          pkg = pkg.contains(".") ? pkg.substring(0, pkg.lastIndexOf('.')) : "";
        }
      }
      return all;
    }

    private static List<Element> localElements(Scope scope) {
      List<Element> list = new ArrayList<>();
      try {
        Iterator<? extends Element> it = scope.getLocalElements().iterator();
        for (int failures = 0; failures < 50; ) {
          try {
            if (!it.hasNext()) {
              break;
            }
            list.add(it.next());
          } catch (RuntimeException e) {
            failures++;
          }
        }
      } catch (RuntimeException e) {
        // A scope javac can't list adds nothing.
      }
      return list;
    }

    private static List<? extends Element> safeEnclosed(Element element) {
      try {
        return element.getEnclosedElements();
      } catch (RuntimeException e) {
        return List.of();
      }
    }

    private static boolean usable(String name) {
      return !name.isEmpty() && !name.startsWith(PLACEHOLDER) && !name.equals("<error>") && !name.equals("this")
          && !name.equals("super");
    }
  }

  static boolean isStatic(Element element) {
    return element.getModifiers().contains(Modifier.STATIC);
  }

  static boolean isObject(Element element) {
    return element instanceof TypeElement type && type.getQualifiedName().contentEquals("java.lang.Object");
  }

  static boolean isTypeKind(ElementKind kind) {
    return kind == ElementKind.CLASS || kind == ElementKind.INTERFACE || kind == ElementKind.ENUM
        || kind == ElementKind.RECORD || kind == ElementKind.ANNOTATION_TYPE;
  }

  static String kindOf(ElementKind kind) {
    return switch (kind) {
      case INTERFACE, ANNOTATION_TYPE -> "interface";
      case ENUM -> "enum";
      case RECORD -> "record";
      default -> "class";
    };
  }

  /**
   * How well {@code name} matches what was typed, mirroring the suggestion list's own filter: 0 for
   * a case-sensitive prefix, 1 for a case-insensitive one, 2 for camel humps or a subsequence that
   * starts at a word start, -1 for no match.
   */
  static int matchQuality(String name, String prefix) {
    if (prefix.isEmpty()) {
      return 2;
    }
    if (name.startsWith(prefix)) {
      return 0;
    }
    if (name.regionMatches(true, 0, prefix, 0, prefix.length())) {
      return 1;
    }
    char first = Character.toLowerCase(prefix.charAt(0));
    for (int start = 0; start < name.length(); start++) {
      char c = name.charAt(start);
      boolean wordStart = start == 0 || Character.isUpperCase(c) || name.charAt(start - 1) == '_';
      if (!wordStart || Character.toLowerCase(c) != first) {
        continue;
      }
      int j = start + 1;
      boolean all = true;
      for (int k = 1; k < prefix.length() && all; k++) {
        char wanted = Character.toLowerCase(prefix.charAt(k));
        while (j < name.length() && Character.toLowerCase(name.charAt(j)) != wanted) {
          j++;
        }
        if (j >= name.length()) {
          all = false;
        }
        j++;
      }
      if (all) {
        return 2;
      }
    }
    return -1;
  }
}
