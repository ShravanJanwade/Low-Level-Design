package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.BlockTree;
import com.sun.source.tree.ClassTree;
import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.ImportTree;
import com.sun.source.tree.LambdaExpressionTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.PackageTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.TreePath;
import com.sun.source.util.TreeScanner;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.Modifier;
import javax.lang.model.element.PackageElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.element.VariableElement;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.ElementFilter;

/**
 * Quick fixes for javac's errors (import a type, implement the missing methods, add a throws
 * clause or a try/catch, add a cast) and source actions (organize imports, generate a constructor,
 * getters, setters, toString, equals and hashCode).
 */
final class Actions {
  private static final Pattern SYMBOL = Pattern.compile("symbol:\\s+(class|variable|interface|enum|record)\\s+([\\w$]+)");
  private static final Pattern UNREPORTED = Pattern.compile("unreported exception ([\\w.$]+)");
  private static final Pattern LOSSY = Pattern.compile("possible lossy conversion from ([\\w.]+) to ([\\w.]+)");
  private static final Pattern SIMPLE_EXPRESSION = Pattern.compile("^[\\w$.]+(\\([^()]*\\))?$");

  private Actions() {}

  /** One action: a title, Monaco's kind for it, and the edits it applies. */
  record Action(String title, String kind, boolean preferred, List<Edit> edits) {
    Map<String, Object> json() {
      Map<String, Object> json = new LinkedHashMap<>();
      json.put("title", title);
      json.put("kind", kind);
      json.put("preferred", preferred);
      List<Map<String, Object>> list = new ArrayList<>();
      edits.forEach(edit -> list.add(edit.json()));
      json.put("edits", list);
      return json;
    }
  }

  /** The {@code actions} response for the selection {@code [start, end]} in {@code path}. */
  static Map<String, Object> actions(Env env, List<SourceFile> files, int release, String path, int start, int end,
      String only) {
    Session session = env.session(files, release).analyze();
    Session.Unit unit = session.unit(path);
    Generator generator = new Generator(env, session, unit);
    List<Action> actions = new ArrayList<>();
    boolean quickFixes = only == null || only.isEmpty() || only.startsWith("quickfix");
    boolean sourceActions = only == null || only.isEmpty() || only.startsWith("source") || only.startsWith("refactor");
    if (quickFixes) {
      for (Diagnostics.Problem problem : Diagnostics.problems(session)) {
        if (problem.path().equals(path) && problem.start() <= Math.max(end, start) && problem.end() >= start) {
          generator.fixes(problem, actions);
        }
      }
    }
    if (sourceActions) {
      generator.sourceActions(start, actions);
    }
    List<Map<String, Object>> list = new ArrayList<>();
    Set<String> titles = new HashSet<>();
    for (Action action : actions) {
      if (!action.edits().isEmpty() && titles.add(action.title())) {
        list.add(action.json());
      }
    }
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    response.put("actions", list);
    return response;
  }

  /** Builds the actions for one file. */
  private static final class Generator {
    private final Session s;
    private final Session.Unit unit;
    private final String text;
    private final String eol;
    private final String step;
    private final TypeIndex index;
    private final Describer describer;

    Generator(Env env, Session session, Session.Unit unit) {
      this.s = session;
      this.unit = unit;
      this.text = unit.text();
      this.eol = Lexer.lineSeparator(text);
      this.step = Lexer.indentUnit(text);
      this.index = env.index(session.release);
      this.describer = new Describer(session, env.docs());
    }

    // ---- Quick fixes ------------------------------------------------------------------------

    void fixes(Diagnostics.Problem problem, List<Action> out) {
      String code = problem.code() == null ? "" : problem.code();
      String message = problem.message();
      if (code.startsWith("compiler.err.cant.resolve")) {
        Matcher symbol = SYMBOL.matcher(message);
        if (symbol.find() && (!symbol.group(1).equals("variable") || Character.isUpperCase(symbol.group(2).charAt(0)))) {
          importFixes(symbol.group(2), out);
        }
      } else if (code.equals("compiler.err.does.not.override.abstract")) {
        TreePath classPath = enclosingClass(s.pathAt(unit, problem.start()));
        if (classPath != null) {
          Action action = implement(classPath, "quickfix");
          if (action != null) {
            out.add(action);
          }
        }
      } else if (code.startsWith("compiler.err.unreported.exception")) {
        Matcher exception = UNREPORTED.matcher(message);
        if (exception.find()) {
          TypeElement type = s.elements.getTypeElement(exception.group(1));
          if (type != null) {
            addThrows(problem, type, out);
            surroundWithTry(problem, type, out);
          }
        }
      } else if (code.equals("compiler.err.prob.found.req")) {
        Matcher lossy = LOSSY.matcher(message);
        if (lossy.find()) {
          String expression = text.substring(problem.start(), problem.end());
          String cast = "(" + lossy.group(2) + ") " + (SIMPLE_EXPRESSION.matcher(expression).matches()
              ? expression : "(" + expression + ")");
          out.add(new Action("Cast to " + lossy.group(2), "quickfix", true,
              List.of(new Edit(unit.path(), problem.start(), problem.end(), cast))));
        }
      } else if (code.equals("unused.import")) {
        int start = Lexer.lineStart(text, problem.start());
        out.add(new Action("Remove the unused import", "quickfix", true,
            List.of(new Edit(unit.path(), start, Lexer.nextLineStart(text, problem.start()), ""))));
        Action organize = organizeImports();
        if (organize != null) {
          out.add(new Action(organize.title(), "quickfix", false, organize.edits()));
        }
      }
    }

    private void importFixes(String simpleName, List<Action> out) {
      List<String[]> candidates = new ArrayList<>();
      for (TypeIndex.Entry entry : index.named(simpleName, unit.test())) {
        candidates.add(new String[] {entry.qualifiedName(), entry.packageName()});
      }
      for (TypeElement type : s.workspaceTypes()) {
        if (type.getSimpleName().contentEquals(simpleName) && type.getEnclosingElement() instanceof PackageElement p
            && !p.getQualifiedName().contentEquals(unit.packageName())) {
          candidates.add(new String[] {type.getQualifiedName().toString(), p.getQualifiedName().toString()});
        }
      }
      for (String[] candidate : candidates.subList(0, Math.min(candidates.size(), 6))) {
        Imports imports = new Imports(s, unit);
        String written = imports.name(candidate[0], candidate[1]);
        if (written.equals(simpleName) && imports.changed()) {
          out.add(new Action("Import " + candidate[0], "quickfix", candidates.size() == 1, imports.edits()));
        }
      }
    }

    private void addThrows(Diagnostics.Problem problem, TypeElement exception, List<Action> out) {
      for (TreePath p = s.pathAt(unit, problem.start()); p != null; p = p.getParentPath()) {
        Tree tree = p.getLeaf();
        if (tree instanceof LambdaExpressionTree || tree instanceof ClassTree) {
          return;
        }
        if (tree instanceof MethodTree method) {
          Imports imports = new Imports(s, unit);
          String name = imports.name(exception);
          Edit edit;
          if (!method.getThrows().isEmpty()) {
            int after = (int) s.end(unit, method.getThrows().get(method.getThrows().size() - 1));
            edit = new Edit(unit.path(), after, after, ", " + name);
          } else {
            int from = method.getParameters().isEmpty()
                ? nameEnd(p) : (int) s.end(unit, method.getParameters().get(method.getParameters().size() - 1));
            int close = Lexer.findCode(text, unit.nonCode(), ')', from);
            if (close < 0) {
              return;
            }
            edit = new Edit(unit.path(), close + 1, close + 1, " throws " + name);
          }
          List<Edit> edits = new ArrayList<>(imports.edits());
          edits.add(edit);
          out.add(new Action("Add throws " + exception.getSimpleName() + " to " + Session.declaredName(p) + "()",
              "quickfix", false, edits));
          return;
        }
      }
    }

    private int nameEnd(TreePath methodPath) {
      int[] range = s.nameRange(unit, methodPath);
      return range == null ? (int) s.start(unit, methodPath.getLeaf()) : range[1];
    }

    private void surroundWithTry(Diagnostics.Problem problem, TypeElement exception, List<Action> out) {
      TreePath statement = null;
      for (TreePath p = s.pathAt(unit, problem.start()); p != null && p.getParentPath() != null; p = p.getParentPath()) {
        Tree parent = p.getParentPath().getLeaf();
        if (parent instanceof LambdaExpressionTree lambda && lambda.getBody() == p.getLeaf()) {
          return;
        }
        if (parent instanceof BlockTree) {
          statement = p;
          break;
        }
        if (parent instanceof ClassTree) {
          return;
        }
      }
      if (statement == null || statement.getLeaf() instanceof VariableTree) {
        return;
      }
      int start = Lexer.lineStart(text, (int) s.start(unit, statement.getLeaf()));
      int end = Lexer.lineEnd(text, (int) s.end(unit, statement.getLeaf()));
      String indent = Lexer.indentOf(text, start);
      Imports imports = new Imports(s, unit);
      String name = imports.name(exception);
      String handler = exception.getQualifiedName().contentEquals("java.lang.InterruptedException")
          ? "Thread.currentThread().interrupt();" : "throw new RuntimeException(e);";
      StringBuilder replacement = new StringBuilder(indent).append("try {").append(eol);
      for (String line : text.substring(start, end).split("\r?\n", -1)) {
        replacement.append(line.isBlank() ? "" : step + line).append(eol);
      }
      replacement.append(indent).append("} catch (").append(name).append(" e) {").append(eol)
          .append(indent).append(step).append(handler).append(eol)
          .append(indent).append('}');
      List<Edit> edits = new ArrayList<>(imports.edits());
      edits.add(new Edit(unit.path(), start, end, replacement.toString()));
      out.add(new Action("Surround with try/catch", "quickfix", false, edits));
    }

    // ---- Source actions ---------------------------------------------------------------------

    void sourceActions(int cursor, List<Action> out) {
      Action organize = organizeImports();
      if (organize != null) {
        out.add(organize);
      }
      TreePath classPath = enclosingClass(s.pathAt(unit, cursor));
      if (classPath == null || !(s.trees.getElement(classPath) instanceof TypeElement type)) {
        return;
      }
      Action implement = implement(classPath, "source.generate");
      if (implement != null) {
        out.add(implement);
      }
      if (type.getKind() != ElementKind.CLASS && type.getKind() != ElementKind.ENUM) {
        return;
      }
      List<VariableElement> fields = new ArrayList<>();
      for (VariableElement field : ElementFilter.fieldsIn(type.getEnclosedElements())) {
        if (!field.getModifiers().contains(Modifier.STATIC) && s.declaration(field) != null) {
          fields.add(field);
        }
      }
      constructor(classPath, type, fields, cursor, out);
      accessors(classPath, type, fields, cursor, out);
      if (findMethod(type, "toString", 0) == null) {
        Imports imports = new Imports(s, unit);
        out.add(insertAction("Generate toString()", classPath, cursor, false, List.of(toStringMethod(type, fields, imports)), imports));
      }
      if (type.getKind() == ElementKind.CLASS && !fields.isEmpty() && findMethod(type, "equals", 1) == null
          && findMethod(type, "hashCode", 0) == null) {
        Imports imports = new Imports(s, unit);
        out.add(insertAction("Generate equals() and hashCode()", classPath, cursor, false,
            equalsAndHashCode(type, fields, imports), imports));
      }
    }

    private void constructor(TreePath classPath, TypeElement type, List<VariableElement> fields, int cursor, List<Action> out) {
      List<VariableElement> required = new ArrayList<>();
      List<VariableElement> uninitialized = new ArrayList<>();
      for (VariableElement field : fields) {
        TreePath declaration = s.declaration(field);
        boolean initialized = declaration != null && declaration.getLeaf() instanceof VariableTree v && v.getInitializer() != null;
        if (!initialized) {
          uninitialized.add(field);
          if (field.getModifiers().contains(Modifier.FINAL)) {
            required.add(field);
          }
        }
      }
      List<VariableElement> params = required.isEmpty() ? uninitialized : required;
      if (params.isEmpty()) {
        return;
      }
      for (ExecutableElement existing : ElementFilter.constructorsIn(type.getEnclosedElements())) {
        if (existing.getParameters().size() == params.size() && s.declaration(existing) != null) {
          boolean same = true;
          for (int i = 0; i < params.size() && same; i++) {
            same = s.types.isSameType(s.types.erasure(existing.getParameters().get(i).asType()),
                s.types.erasure(params.get(i).asType()));
          }
          if (same) {
            return;
          }
        }
      }
      Imports imports = new Imports(s, unit);
      Printer printer = imports.printer();
      List<String> parameters = new ArrayList<>();
      StringBuilder body = new StringBuilder();
      for (VariableElement field : params) {
        parameters.add(printer.type(field.asType()) + " " + field.getSimpleName());
        body.append(step).append("this.").append(field.getSimpleName()).append(" = ").append(field.getSimpleName()).append(";\n");
      }
      String visibility = type.getKind() == ElementKind.ENUM ? "" : "public ";
      String code = visibility + type.getSimpleName() + "(" + String.join(", ", parameters) + ") {\n" + body + "}";
      String names = params.size() == fields.size() ? "all fields" : "the " + (required.isEmpty() ? "uninitialized" : "final") + " fields";
      out.add(insertAction("Generate a constructor for " + names, classPath, cursor, true, List.of(code), imports));
    }

    private void accessors(TreePath classPath, TypeElement type, List<VariableElement> fields, int cursor, List<Action> out) {
      Imports getterImports = new Imports(s, unit);
      Imports bothImports = new Imports(s, unit);
      List<String> getters = new ArrayList<>();
      List<String> both = new ArrayList<>();
      boolean anySetter = false;
      for (VariableElement field : fields) {
        String name = field.getSimpleName().toString();
        String capitalized = Character.toUpperCase(name.charAt(0)) + name.substring(1);
        boolean bool = field.asType().getKind() == TypeKind.BOOLEAN;
        String getterName = bool ? (name.startsWith("is") && name.length() > 2 && Character.isUpperCase(name.charAt(2))
            ? name : "is" + capitalized) : "get" + capitalized;
        if (findMethod(type, getterName, 0) == null) {
          getters.add("public " + getterImports.printer().type(field.asType()) + " " + getterName + "() {\n"
              + step + "return " + name + ";\n}");
          both.add("public " + bothImports.printer().type(field.asType()) + " " + getterName + "() {\n"
              + step + "return " + name + ";\n}");
        }
        String setterName = "set" + (bool && getterName.equals(name) ? name.substring(2) : capitalized);
        if (!field.getModifiers().contains(Modifier.FINAL) && findMethod(type, setterName, 1) == null) {
          anySetter = true;
          both.add("public void " + setterName + "(" + bothImports.printer().type(field.asType()) + " " + name + ") {\n"
              + step + "this." + name + " = " + name + ";\n}");
        }
      }
      if (!getters.isEmpty()) {
        out.add(insertAction("Generate getters", classPath, cursor, false, getters, getterImports));
      }
      if (anySetter) {
        out.add(insertAction("Generate getters and setters", classPath, cursor, false, both, bothImports));
      }
    }

    private String toStringMethod(TypeElement type, List<VariableElement> fields, Imports imports) {
      StringBuilder expression = new StringBuilder("\"").append(type.getSimpleName()).append('[');
      for (int i = 0; i < fields.size(); i++) {
        String name = fields.get(i).getSimpleName().toString();
        String value = fields.get(i).asType().getKind() == TypeKind.ARRAY
            ? imports.name("java.util.Arrays", "java.util") + ".toString(" + name + ")" : name;
        expression.append(i == 0 ? "" : ", ").append(name).append("=\" + ").append(value).append(" + \"");
      }
      expression.append("]\"");
      return "@Override\npublic String toString() {\n" + step + "return " + expression + ";\n}";
    }

    private List<String> equalsAndHashCode(TypeElement type, List<VariableElement> fields, Imports imports) {
      String pattern = type.getSimpleName() + (type.getTypeParameters().isEmpty() ? "" : "<?>");
      List<String> comparisons = new ArrayList<>();
      List<String> hashed = new ArrayList<>();
      List<String> arrays = new ArrayList<>();
      for (VariableElement field : fields) {
        String name = field.getSimpleName().toString();
        TypeMirror fieldType = field.asType();
        switch (fieldType.getKind()) {
          case FLOAT -> comparisons.add("Float.compare(" + name + ", that." + name + ") == 0");
          case DOUBLE -> comparisons.add("Double.compare(" + name + ", that." + name + ") == 0");
          case ARRAY -> comparisons.add(imports.name("java.util.Arrays", "java.util") + ".equals(" + name + ", that." + name + ")");
          default -> comparisons.add(fieldType.getKind().isPrimitive() ? name + " == that." + name
              : imports.name("java.util.Objects", "java.util") + ".equals(" + name + ", that." + name + ")");
        }
        if (fieldType.getKind() == TypeKind.ARRAY) {
          arrays.add(name);
        } else {
          hashed.add(name);
        }
      }
      String equals = "@Override\npublic boolean equals(Object other) {\n"
          + step + "if (this == other) {\n" + step + step + "return true;\n" + step + "}\n"
          + step + "if (!(other instanceof " + pattern + " that)) {\n" + step + step + "return false;\n" + step + "}\n"
          + step + "return " + String.join(eolJoin(), comparisons) + ";\n}";
      String hash;
      if (arrays.isEmpty()) {
        hash = step + "return " + imports.name("java.util.Objects", "java.util") + ".hash(" + String.join(", ", hashed) + ");\n";
      } else {
        String arraysName = imports.name("java.util.Arrays", "java.util");
        StringBuilder body = new StringBuilder(step).append("int result = ")
            .append(hashed.isEmpty() ? "0" : imports.name("java.util.Objects", "java.util") + ".hash(" + String.join(", ", hashed) + ")")
            .append(";\n");
        for (String array : arrays) {
          body.append(step).append("result = 31 * result + ").append(arraysName).append(".hashCode(").append(array).append(");\n");
        }
        hash = body.append(step).append("return result;\n").toString();
      }
      return List.of(equals, "@Override\npublic int hashCode() {\n" + hash + "}");
    }

    private String eolJoin() {
      return "\n" + step + step + "&& ";
    }

    /** Implements every abstract method the class still lacks, before its closing brace. */
    private Action implement(TreePath classPath, String kind) {
      if (!(s.trees.getElement(classPath) instanceof TypeElement type)) {
        return null;
      }
      List<ExecutableElement> missing = unimplemented(type);
      if (missing.isEmpty()) {
        return null;
      }
      Imports imports = new Imports(s, unit);
      Printer printer = imports.printer();
      List<String> stubs = new ArrayList<>();
      for (ExecutableElement method : missing) {
        stubs.add(Stubs.method(method, describer.asMember(type.asType(), method), describer.paramNames(method), printer,
            false, step, false));
      }
      String title = missing.size() == 1 ? "Implement " + missing.get(0).getSimpleName() + "()"
          : "Implement the " + missing.size() + " missing methods";
      List<Edit> edits = new ArrayList<>(imports.edits());
      edits.add(beforeClosingBrace(classPath, stubs));
      return new Action(title, kind, kind.equals("quickfix"), edits);
    }

    private List<ExecutableElement> unimplemented(TypeElement type) {
      List<ExecutableElement> missing = new ArrayList<>();
      if (type.getModifiers().contains(Modifier.ABSTRACT) || type.getKind() == ElementKind.INTERFACE
          || type.getKind() == ElementKind.ANNOTATION_TYPE) {
        return missing;
      }
      List<? extends Element> all = s.elements.getAllMembers(type);
      List<ExecutableElement> concrete = new ArrayList<>();
      for (ExecutableElement method : ElementFilter.methodsIn(all)) {
        if (!method.getModifiers().contains(Modifier.ABSTRACT)) {
          concrete.add(method);
        }
      }
      Set<String> seen = new HashSet<>();
      for (ExecutableElement method : ElementFilter.methodsIn(all)) {
        if (!method.getModifiers().contains(Modifier.ABSTRACT)) {
          continue;
        }
        boolean implemented = false;
        for (ExecutableElement candidate : concrete) {
          if (candidate.getSimpleName().equals(method.getSimpleName()) && s.elements.overrides(candidate, method, type)) {
            implemented = true;
            break;
          }
        }
        List<String> params = new ArrayList<>();
        method.getParameters().forEach(p -> params.add(s.types.erasure(p.asType()).toString()));
        if (!implemented && seen.add(method.getSimpleName() + params.toString())) {
          missing.add(method);
        }
      }
      return missing;
    }

    private Action insertAction(String title, TreePath classPath, int cursor, boolean afterFields, List<String> members,
        Imports imports) {
      List<Edit> edits = new ArrayList<>(imports.edits());
      Edit atCursor = atBlankLine(classPath, cursor, members);
      edits.add(atCursor != null ? atCursor : afterFields ? afterFields(classPath, members) : beforeClosingBrace(classPath, members));
      return new Action(title, "source.generate", false, edits);
    }

    /** Inserts at the cursor when it rests on a blank line directly in the class body. */
    private Edit atBlankLine(TreePath classPath, int cursor, List<String> members) {
      TreePath at = s.pathAt(unit, cursor);
      if (at.getLeaf() != classPath.getLeaf() || !Lexer.blankLine(text, cursor)) {
        return null;
      }
      long bodyStart = Lexer.findCode(text, unit.nonCode(), '{', (int) s.start(unit, classPath.getLeaf()));
      if (bodyStart < 0 || cursor <= bodyStart) {
        return null;
      }
      int line = Lexer.lineStart(text, cursor);
      String indent = memberIndent(classPath);
      int previous = Lexer.skipWhitespaceBack(text, line);
      boolean afterOpenBrace = previous > 0 && text.charAt(previous - 1) == '{';
      int previousLineEnd = line;
      if (previousLineEnd > 0 && text.charAt(previousLineEnd - 1) == '\n') {
        previousLineEnd--;
      }
      if (previousLineEnd > 0 && text.charAt(previousLineEnd - 1) == '\r') {
        previousLineEnd--;
      }
      boolean blankBefore = previousLineEnd < line && Lexer.blankLine(text, previousLineEnd);
      String prefix = afterOpenBrace || blankBefore ? "" : eol;
      int nextLine = Lexer.nextLineStart(text, cursor);
      boolean blankAfter = nextLine < text.length() && Lexer.blankLine(text, nextLine);
      int next = Lexer.skipWhitespace(text, nextLine);
      boolean beforeCloseBrace = next < text.length() && text.charAt(next) == '}';
      String suffix = blankAfter || beforeCloseBrace ? "" : eol;
      return new Edit(unit.path(), line, Lexer.lineEnd(text, cursor), prefix + join(members, indent) + suffix);
    }

    private Edit afterFields(TreePath classPath, List<String> members) {
      ClassTree c = (ClassTree) classPath.getLeaf();
      Tree lastField = null;
      for (Tree member : c.getMembers()) {
        if (member instanceof VariableTree && s.start(unit, member) >= 0) {
          lastField = member;
        }
      }
      if (lastField == null) {
        return beforeClosingBrace(classPath, members);
      }
      int at = Lexer.nextLineStart(text, (int) s.end(unit, lastField));
      return new Edit(unit.path(), at, at, eol + join(members, memberIndent(classPath)) + eol);
    }

    private Edit beforeClosingBrace(TreePath classPath, List<String> members) {
      long end = s.end(unit, classPath.getLeaf());
      int close = (int) end - 1;
      if (close < 0 || close >= text.length() || text.charAt(close) != '}') {
        close = text.lastIndexOf('}', Math.max(0, (int) end));
      }
      String indent = memberIndent(classPath);
      int line = Lexer.lineStart(text, close);
      boolean braceAlone = text.substring(line, close).isBlank();
      int previous = Lexer.skipWhitespaceBack(text, braceAlone ? line : close);
      boolean emptyBody = previous > 0 && text.charAt(previous - 1) == '{';
      String body = join(members, indent);
      if (braceAlone) {
        return new Edit(unit.path(), line, line, (emptyBody ? "" : eol) + body + eol);
      }
      return new Edit(unit.path(), close, close, eol + body + eol + Lexer.indentOf(text, close));
    }

    private String join(List<String> members, String indent) {
      List<String> blocks = new ArrayList<>();
      for (String member : members) {
        blocks.add(Stubs.indentLines(member, indent, eol));
      }
      return String.join(eol + eol, blocks);
    }

    private String memberIndent(TreePath classPath) {
      ClassTree c = (ClassTree) classPath.getLeaf();
      for (Tree member : c.getMembers()) {
        long start = s.start(unit, member);
        if (start >= 0 && !(member instanceof MethodTree m && m.getName().contentEquals("<init>")
            && s.end(unit, member) < 0)) {
          String indent = Lexer.indentOf(text, (int) start);
          int line = Lexer.lineStart(text, (int) start);
          if (line > Lexer.lineStart(text, (int) s.start(unit, c))) {
            return indent;
          }
        }
      }
      return Lexer.indentOf(text, (int) Math.max(0, s.start(unit, c))) + step;
    }

    private ExecutableElement findMethod(TypeElement type, String name, int params) {
      for (ExecutableElement method : ElementFilter.methodsIn(type.getEnclosedElements())) {
        if (method.getSimpleName().contentEquals(name) && method.getParameters().size() == params) {
          return method;
        }
      }
      return null;
    }

    private static TreePath enclosingClass(TreePath path) {
      for (TreePath p = path; p != null; p = p.getParentPath()) {
        if (p.getLeaf() instanceof ClassTree) {
          return p;
        }
      }
      return null;
    }

    // ---- Organize imports -------------------------------------------------------------------

    private Action organizeImports() {
      List<? extends ImportTree> imports = unit.tree().getImports();
      Set<String> used = new HashSet<>();
      new TreeScanner<Void, Void>() {
        @Override
        public Void visitImport(ImportTree node, Void unused) {
          return null;
        }

        @Override
        public Void visitPackage(PackageTree node, Void unused) {
          return null;
        }

        @Override
        public Void visitIdentifier(IdentifierTree node, Void unused) {
          used.add(node.getName().toString());
          return null;
        }
      }.scan(unit.tree(), null);
      Set<String> regular = new TreeSet<>();
      Set<String> statics = new TreeSet<>();
      for (ImportTree tree : imports) {
        String name = tree.getQualifiedIdentifier().toString();
        String simple = name.substring(name.lastIndexOf('.') + 1);
        if (simple.equals("*") || used.contains(simple) || text.contains("@link " + simple)) {
          (tree.isStatic() ? statics : regular).add(name);
        }
      }
      Set<String> imported = new HashSet<>();
      for (String name : regular) {
        imported.add(name.substring(name.lastIndexOf('.') + 1));
      }
      for (Diagnostics.Problem problem : Diagnostics.problems(s)) {
        if (!problem.path().equals(unit.path()) || problem.code() == null || !problem.code().startsWith("compiler.err.cant.resolve")) {
          continue;
        }
        Matcher symbol = SYMBOL.matcher(problem.message());
        if (!symbol.find() || imported.contains(symbol.group(2))) {
          continue;
        }
        List<TypeIndex.Entry> candidates = index.named(symbol.group(2), unit.test());
        if (candidates.size() == 1 || (!candidates.isEmpty() && candidates.get(0).rank() == 0
            && (candidates.size() < 2 || candidates.get(1).rank() > 0))) {
          regular.add(candidates.get(0).qualifiedName());
          imported.add(symbol.group(2));
        }
      }
      List<String> lines = new ArrayList<>();
      statics.forEach(name -> lines.add("import static " + name + ";"));
      if (!statics.isEmpty() && !regular.isEmpty()) {
        lines.add("");
      }
      regular.forEach(name -> lines.add("import " + name + ";"));
      String block = String.join(eol, lines);
      if (imports.isEmpty()) {
        if (regular.isEmpty()) {
          return null;
        }
        Imports helper = new Imports(s, unit);
        for (String name : regular) {
          helper.name(name, name.substring(0, name.lastIndexOf('.')));
        }
        return new Action("Organize imports", "source.organizeImports", false, helper.edits());
      }
      int start = Lexer.lineStart(text, (int) s.start(unit, imports.get(0)));
      int end = Lexer.nextLineStart(text, (int) s.end(unit, imports.get(imports.size() - 1)));
      String current = text.substring(start, end);
      String replacement = block.isEmpty() ? "" : block + eol;
      if (block.isEmpty()) {
        while (end < text.length() && Lexer.blankLine(text, end) && Lexer.nextLineStart(text, end) > end) {
          end = Lexer.nextLineStart(text, end);
        }
      }
      if (current.equals(replacement)) {
        return null;
      }
      return new Action("Organize imports", "source.organizeImports", false,
          List.of(new Edit(unit.path(), start, end, replacement)));
    }
  }
}
