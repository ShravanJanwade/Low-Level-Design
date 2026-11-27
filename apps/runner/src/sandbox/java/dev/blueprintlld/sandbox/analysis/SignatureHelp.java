package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.ImportTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.MethodInvocationTree;
import com.sun.source.tree.NewClassTree;
import com.sun.source.tree.ParameterizedTypeTree;
import com.sun.source.tree.Tree;
import com.sun.source.util.TreePath;
import java.util.ArrayList;
import java.util.BitSet;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.Modifier;
import javax.lang.model.element.TypeElement;
import javax.lang.model.type.DeclaredType;
import javax.lang.model.type.ExecutableType;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.ElementFilter;

/** Parameter hints: the overloads of the call around the cursor and which argument is being typed. */
final class SignatureHelp {
  private static final Set<String> NOT_CALLS = Set.of(
      "if", "for", "while", "switch", "catch", "synchronized", "return", "throw", "try", "new", "assert", "yield");

  private SignatureHelp() {}

  /** The {@code signature} response for the cursor at {@code offset}. */
  static Map<String, Object> help(Env env, List<SourceFile> files, int release, String path, int offset) {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    response.put("signatures", List.of());
    SourceFile target = files.stream().filter(f -> f.path().equals(path)).findFirst().orElse(null);
    if (target == null) {
      return response;
    }
    String text = target.source();
    int cursor = Math.max(0, Math.min(offset, text.length()));
    if (Lexer.insideNonCode(text, cursor)) {
      return response;
    }
    BitSet nonCode = Lexer.nonCode(text);
    int open = -1;
    int commas = 0;
    int depth = 0;
    for (int i = cursor - 1; i >= 0; i--) {
      if (nonCode.get(i)) {
        continue;
      }
      char c = text.charAt(i);
      if (c == ')' || c == ']' || c == '}') {
        depth++;
      } else if (c == '(' || c == '[' || c == '{') {
        if (depth == 0) {
          open = c == '(' ? i : -1;
          break;
        }
        depth--;
      } else if (c == ',' && depth == 0) {
        commas++;
      } else if (c == ';' && depth == 0) {
        break;
      }
    }
    if (open < 0) {
      return response;
    }
    int nameEnd = Lexer.skipWhitespaceBack(text, open);
    if (nameEnd > 0 && text.charAt(nameEnd - 1) == '>') {
      int nested = 0;
      int i = nameEnd - 1;
      for (; i >= 0; i--) {
        char c = text.charAt(i);
        if (c == '>') {
          nested++;
        } else if (c == '<' && --nested == 0) {
          break;
        }
      }
      nameEnd = Lexer.skipWhitespaceBack(text, Math.max(i, 0));
    }
    int nameStart = Lexer.identifierStart(text, nameEnd);
    if (nameStart == nameEnd || NOT_CALLS.contains(text.substring(nameStart, nameEnd))) {
      return response;
    }

    int argEnd = Lexer.identifierEnd(text, cursor);
    int before = Lexer.skipWhitespaceBack(text, Lexer.identifierStart(text, cursor));
    boolean emptyArgument = before > 0 && (text.charAt(before - 1) == '(' || text.charAt(before - 1) == ',')
        && Lexer.identifierStart(text, cursor) == argEnd;
    StringBuilder insertion = new StringBuilder(emptyArgument ? Completion.PLACEHOLDER : "");
    if (Lexer.restOfLineBlank(text, argEnd)) {
      insertion.append(")".repeat(Lexer.unclosedParens(text, nonCode, argEnd))).append(';');
    }
    String patched = text.substring(0, argEnd) + insertion + text.substring(argEnd);
    Session session = env.patched(files, release, Map.of(path, patched)).analyze();
    Session.Unit unit = session.unit(path);
    TreePath namePath = session.pathAt(unit, nameEnd - 1);
    Describer describer = new Describer(session, env.docs());
    Calls calls = new Calls(session);
    List<ExecutableElement> candidates = calls.candidates(namePath, text.substring(nameStart, nameEnd));
    if (candidates.isEmpty()) {
      return response;
    }
    candidates.sort(Comparator.comparingInt(m -> m.getParameters().size()));
    ExecutableElement resolved = calls.resolved;
    List<Map<String, Object>> signatures = new ArrayList<>();
    int active = -1;
    for (int i = 0; i < candidates.size(); i++) {
      ExecutableElement method = candidates.get(i);
      signatures.add(signature(describer, method, calls.site));
      if (method.equals(resolved)) {
        active = i;
      }
    }
    if (active < 0) {
      active = 0;
      for (int i = 0; i < candidates.size(); i++) {
        ExecutableElement method = candidates.get(i);
        if (method.getParameters().size() > commas || (method.isVarArgs() && method.getParameters().size() - 1 <= commas)) {
          active = i;
          break;
        }
      }
    }
    response.put("signatures", signatures);
    response.put("activeSignature", active);
    ExecutableElement chosen = candidates.get(active);
    int parameter = chosen.isVarArgs() ? Math.min(commas, chosen.getParameters().size() - 1) : commas;
    response.put("activeParameter", parameter);
    return response;
  }

  private static Map<String, Object> signature(Describer describer, ExecutableElement method, TypeMirror site) {
    Printer printer = Printer.SIMPLE;
    ExecutableType type = describer.asMember(site, method);
    List<String> names = describer.paramNames(method);
    StringBuilder label = new StringBuilder();
    if (method.getKind() == ElementKind.CONSTRUCTOR) {
      label.append(method.getEnclosingElement().getSimpleName());
    } else {
      label.append(printer.type(type.getReturnType())).append(' ').append(method.getSimpleName());
    }
    label.append('(');
    List<Map<String, Object>> parameters = new ArrayList<>();
    List<? extends TypeMirror> types = type.getParameterTypes();
    for (int i = 0; i < types.size(); i++) {
      if (i > 0) {
        label.append(", ");
      }
      TypeMirror parameterType = types.get(i);
      String written = method.isVarArgs() && i == types.size() - 1 && parameterType.getKind() == TypeKind.ARRAY
          ? printer.type(((javax.lang.model.type.ArrayType) parameterType).getComponentType()) + "..."
          : printer.type(parameterType);
      int start = label.length();
      label.append(written).append(' ').append(i < names.size() ? names.get(i) : "arg" + i);
      Map<String, Object> parameter = new LinkedHashMap<>();
      parameter.put("start", start);
      parameter.put("end", label.length());
      String doc = describer.paramDoc(method, i);
      if (!doc.isEmpty()) {
        parameter.put("documentation", doc);
      }
      parameters.add(parameter);
    }
    label.append(')');
    Map<String, Object> signature = new LinkedHashMap<>();
    signature.put("label", label.toString());
    String doc = describer.doc(method);
    int paragraph = doc.indexOf("\n\n");
    String summary = paragraph < 0 ? doc : doc.substring(0, paragraph);
    if (!summary.isBlank()) {
      signature.put("documentation", summary);
    }
    signature.put("parameters", parameters);
    return signature;
  }

  /** Finds the methods or constructors a call could mean, and the receiver type for generics. */
  private static final class Calls {
    private final Session s;
    TypeMirror site;
    ExecutableElement resolved;

    Calls(Session session) {
      this.s = session;
    }

    List<ExecutableElement> candidates(TreePath namePath, String name) {
      Tree leaf = namePath.getLeaf();
      TreePath parentPath = namePath.getParentPath();
      Tree parent = parentPath == null ? null : parentPath.getLeaf();
      if (parent instanceof ParameterizedTypeTree && parentPath.getParentPath() != null) {
        parentPath = parentPath.getParentPath();
        parent = parentPath.getLeaf();
      }
      if (parent instanceof NewClassTree created) {
        if (s.trees.getElement(parentPath) instanceof ExecutableElement constructor) {
          resolved = constructor;
        }
        Element type = s.trees.getElement(new TreePath(parentPath, created.getIdentifier()));
        if (type instanceof TypeElement typeElement) {
          site = typeElement.asType();
          return constructors(typeElement, namePath);
        }
        return new ArrayList<>();
      }
      if (!(parent instanceof MethodInvocationTree)) {
        return new ArrayList<>();
      }
      if (s.trees.getElement(namePath) instanceof ExecutableElement method) {
        resolved = method;
      }
      if (leaf instanceof MemberSelectTree select) {
        TreePath qualifier = new TreePath(namePath, select.getExpression());
        Element element = s.trees.getElement(qualifier);
        boolean staticCall = element instanceof TypeElement;
        site = staticCall ? element.asType() : s.trees.getTypeMirror(qualifier);
        if (site == null || site.getKind() != TypeKind.DECLARED) {
          return new ArrayList<>();
        }
        List<ExecutableElement> result = new ArrayList<>();
        for (ExecutableElement method : methodsNamed((TypeElement) ((DeclaredType) site).asElement(), name)) {
          if ((!staticCall || method.getModifiers().contains(Modifier.STATIC)) && accessible(namePath, method, site)) {
            result.add(method);
          }
        }
        return result;
      }
      if (leaf instanceof IdentifierTree) {
        if (name.equals("this") || name.equals("super")) {
          TypeElement current = enclosingClass(namePath);
          if (current == null) {
            return new ArrayList<>();
          }
          TypeElement owner = current;
          if (name.equals("super") && s.types.asElement(current.getSuperclass()) instanceof TypeElement superType) {
            owner = superType;
          }
          site = owner.asType();
          return constructors(owner, namePath);
        }
        List<ExecutableElement> result = new ArrayList<>();
        for (TreePath p = namePath; p != null; p = p.getParentPath()) {
          if (p.getLeaf() instanceof ClassTree && s.trees.getElement(p) instanceof TypeElement type) {
            for (ExecutableElement method : methodsNamed(type, name)) {
              if (!result.contains(method)) {
                result.add(method);
              }
            }
            if (!result.isEmpty()) {
              site = type.asType();
              return result;
            }
          }
        }
        for (ImportTree tree : namePath.getCompilationUnit().getImports()) {
          if (tree.isStatic() && tree.getQualifiedIdentifier() instanceof MemberSelectTree select
              && (select.getIdentifier().contentEquals(name) || select.getIdentifier().contentEquals("*"))) {
            TypeElement owner = s.elements.getTypeElement(select.getExpression().toString());
            if (owner != null) {
              for (ExecutableElement method : methodsNamed(owner, name)) {
                if (method.getModifiers().contains(Modifier.STATIC)) {
                  result.add(method);
                }
              }
            }
          }
        }
        return result;
      }
      return new ArrayList<>();
    }

    private List<ExecutableElement> methodsNamed(TypeElement type, String name) {
      List<ExecutableElement> result = new ArrayList<>();
      Map<String, ExecutableElement> bySignature = new LinkedHashMap<>();
      for (Element member : s.elements.getAllMembers(type)) {
        if (member.getKind() == ElementKind.METHOD && member.getSimpleName().contentEquals(name)) {
          ExecutableElement method = (ExecutableElement) member;
          List<String> params = new ArrayList<>();
          method.getParameters().forEach(p -> params.add(s.types.erasure(p.asType()).toString()));
          bySignature.putIfAbsent(params.toString(), method);
        }
      }
      result.addAll(bySignature.values());
      return result;
    }

    private List<ExecutableElement> constructors(TypeElement type, TreePath from) {
      List<ExecutableElement> result = new ArrayList<>();
      for (ExecutableElement constructor : ElementFilter.constructorsIn(type.getEnclosedElements())) {
        if (accessible(from, constructor, type.asType())) {
          result.add(constructor);
        }
      }
      return result;
    }

    private boolean accessible(TreePath from, Element member, TypeMirror site) {
      try {
        return site instanceof DeclaredType declared
            ? s.trees.isAccessible(s.trees.getScope(from), member, declared)
            : member.getModifiers().contains(Modifier.PUBLIC);
      } catch (RuntimeException e) {
        return member.getModifiers().contains(Modifier.PUBLIC);
      }
    }

    private TypeElement enclosingClass(TreePath path) {
      for (TreePath p = path; p != null; p = p.getParentPath()) {
        if (p.getLeaf() instanceof ClassTree && s.trees.getElement(p) instanceof TypeElement type) {
          return type;
        }
      }
      return null;
    }
  }
}
