package dev.blueprintlld.sandbox.analysis;

import com.sun.source.doctree.DocCommentTree;
import com.sun.source.tree.ClassTree;
import com.sun.source.tree.CompilationUnitTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.TypeParameterTree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.DocTrees;
import com.sun.source.util.JavacTask;
import com.sun.source.util.TreePath;
import java.io.IOException;
import java.io.InputStream;
import java.io.PrintWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.ModuleElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.type.ArrayType;
import javax.lang.model.type.DeclaredType;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.Elements;
import javax.lang.model.util.Types;
import javax.tools.JavaCompiler;
import javax.tools.StandardJavaFileManager;

/**
 * Parameter names and Javadoc for JDK types, read from the JDK's own {@code lib/src.zip}. The
 * compiled platform classes keep neither, so without the sources a parameter shows as
 * {@code arg0}. Every lookup degrades to nothing when the zip is missing.
 */
final class Docs implements AutoCloseable {
  private static final int CACHE_CLASSES = 48;

  /** One method or constructor in a parsed source: its normalized parameter types and its docs. */
  record Member(String name, List<String> paramTypes, List<String> paramNames, String doc,
      Map<String, String> paramDocs, boolean inherits) {}

  /** What was read from one type's source. */
  record ClassSource(String doc, List<Member> methods, Map<String, String> fields, Map<String, ClassSource> nested) {}

  private final JavaCompiler compiler;
  private final StandardJavaFileManager manager;
  private final ZipFile zip;
  private final Map<String, ClassSource> cache = new LinkedHashMap<>(64, 0.75f, true) {
    private static final long serialVersionUID = 1L;

    @Override
    protected boolean removeEldestEntry(Map.Entry<String, ClassSource> eldest) {
      return size() > CACHE_CLASSES;
    }
  };
  private final Set<String> missing = new HashSet<>();

  Docs(JavaCompiler compiler) {
    this.compiler = compiler;
    this.manager = compiler.getStandardFileManager(null, Locale.US, StandardCharsets.UTF_8);
    this.zip = openSourceZip();
  }

  private static ZipFile openSourceZip() {
    Path zip = Path.of(System.getProperty("java.home"), "lib", "src.zip");
    if (!Files.isRegularFile(zip)) {
      return null;
    }
    try {
      return new ZipFile(zip.toFile(), StandardCharsets.UTF_8);
    } catch (IOException e) {
      return null;
    }
  }

  boolean available() {
    return zip != null;
  }

  /** The parsed source of a JDK type, or null for library and workspace types. */
  ClassSource source(TypeElement type, Elements elements) {
    if (zip == null) {
      return null;
    }
    List<String> nesting = new ArrayList<>();
    TypeElement outer = type;
    while (outer.getEnclosingElement() instanceof TypeElement enclosing) {
      nesting.add(0, outer.getSimpleName().toString());
      outer = enclosing;
    }
    ModuleElement module = elements.getModuleOf(outer);
    if (module == null || module.isUnnamed()) {
      return null;
    }
    String entry = module.getQualifiedName() + "/" + outer.getQualifiedName().toString().replace('.', '/') + ".java";
    ClassSource source = cache.get(entry);
    if (source == null && !missing.contains(entry)) {
      source = parse(entry, outer.getSimpleName().toString());
      if (source == null) {
        missing.add(entry);
      } else {
        cache.put(entry, source);
      }
    }
    for (String name : nesting) {
      source = source == null ? null : source.nested().get(name);
    }
    return source;
  }

  /** The source member that declares {@code method}, matched by name and parameter types. */
  Member member(ExecutableElement method, Elements elements, Types types) {
    if (!(method.getEnclosingElement() instanceof TypeElement owner)) {
      return null;
    }
    ClassSource source = source(owner, elements);
    if (source == null) {
      return null;
    }
    String name = method.getKind() == ElementKind.CONSTRUCTOR ? "<init>" : method.getSimpleName().toString();
    List<String> erased = new ArrayList<>();
    method.getParameters().forEach(p -> erased.add(simpleErasure(p.asType(), types)));
    for (Member member : source.methods()) {
      if (member.name().equals(name) && member.paramTypes().size() == erased.size() && sameTypes(member.paramTypes(), erased)) {
        return member;
      }
    }
    return null;
  }

  /** Real parameter names for a JDK method, or null when the source can't be found. */
  List<String> paramNames(ExecutableElement method, Elements elements, Types types) {
    Member member = member(method, elements, types);
    return member == null ? null : member.paramNames();
  }

  /** The Markdown documentation of a JDK element (without looking at overridden methods), or "". */
  String doc(Element element, Elements elements, Types types) {
    if (element instanceof ExecutableElement method) {
      Member member = member(method, elements, types);
      return member == null ? "" : member.doc();
    }
    if (element instanceof TypeElement type) {
      ClassSource source = source(type, elements);
      return source == null ? "" : source.doc();
    }
    if (element.getEnclosingElement() instanceof TypeElement owner
        && (element.getKind() == ElementKind.FIELD || element.getKind() == ElementKind.ENUM_CONSTANT)) {
      ClassSource source = source(owner, elements);
      return source == null ? "" : source.fields().getOrDefault(element.getSimpleName().toString(), "");
    }
    return "";
  }

  private static boolean sameTypes(List<String> fromSource, List<String> fromElement) {
    for (int i = 0; i < fromSource.size(); i++) {
      String a = fromSource.get(i);
      if (!a.equals("*") && !a.equals(fromElement.get(i))) {
        return false;
      }
    }
    return true;
  }

  /** The simple name of a type's erasure, such as {@code Object} or {@code int[]}. */
  static String simpleErasure(TypeMirror type, Types types) {
    TypeMirror erased = types.erasure(type);
    return switch (erased.getKind()) {
      case ARRAY -> simpleErasure(((ArrayType) erased).getComponentType(), types) + "[]";
      case DECLARED -> ((DeclaredType) erased).asElement().getSimpleName().toString();
      default -> erased.toString();
    };
  }

  private ClassSource parse(String entryName, String simpleName) {
    ZipEntry entry = zip.getEntry(entryName);
    if (entry == null) {
      return null;
    }
    String text;
    try (InputStream input = zip.getInputStream(entry)) {
      text = new String(input.readAllBytes(), StandardCharsets.UTF_8);
    } catch (IOException e) {
      return null;
    }
    try {
      JavacTask task = (JavacTask) compiler.getTask(new PrintWriter(Writer.nullWriter()), manager, d -> { },
          List.of("-proc:none"), null, List.of(new Session.MemorySource(entryName, text)));
      DocTrees docTrees = DocTrees.instance(task);
      for (CompilationUnitTree unit : task.parse()) {
        for (Tree decl : unit.getTypeDecls()) {
          if (decl instanceof ClassTree c && c.getSimpleName().contentEquals(simpleName)) {
            return build(new TreePath(new TreePath(unit), c), docTrees, Set.of());
          }
        }
      }
    } catch (IOException | RuntimeException e) {
      return null;
    }
    return null;
  }

  private static ClassSource build(TreePath classPath, DocTrees docTrees, Set<String> outerTypeVars) {
    ClassTree c = (ClassTree) classPath.getLeaf();
    Set<String> typeVars = new HashSet<>(outerTypeVars);
    for (TypeParameterTree parameter : c.getTypeParameters()) {
      typeVars.add(parameter.getName().toString());
    }
    List<Member> methods = new ArrayList<>();
    Map<String, String> fields = new HashMap<>();
    Map<String, ClassSource> nested = new HashMap<>();
    for (Tree member : c.getMembers()) {
      TreePath path = new TreePath(classPath, member);
      if (member instanceof MethodTree m) {
        Set<String> vars = new HashSet<>(typeVars);
        m.getTypeParameters().forEach(p -> vars.add(p.getName().toString()));
        List<String> types = new ArrayList<>();
        List<String> names = new ArrayList<>();
        for (VariableTree parameter : m.getParameters()) {
          types.add(normalize(parameter.getType(), vars));
          names.add(parameter.getName().toString());
        }
        DocCommentTree doc = docTrees.getDocCommentTree(path);
        Map<String, String> paramDocs = new HashMap<>();
        for (String name : names) {
          String text = DocRenderer.paramDoc(doc, name);
          if (!text.isEmpty()) {
            paramDocs.put(name, text);
          }
        }
        methods.add(new Member(m.getName().toString(), types, names, DocRenderer.inheritsOnly(doc) ? "" : DocRenderer.render(doc),
            paramDocs, DocRenderer.inheritsOnly(doc)));
      } else if (member instanceof VariableTree v) {
        fields.put(v.getName().toString(), DocRenderer.render(docTrees.getDocCommentTree(path)));
      } else if (member instanceof ClassTree inner) {
        nested.put(inner.getSimpleName().toString(), build(path, docTrees, typeVars));
      }
    }
    return new ClassSource(DocRenderer.render(docTrees.getDocCommentTree(classPath)), methods, fields, nested);
  }

  /** A parameter type as written, reduced to what an erased simple name can be matched against. */
  private static String normalize(Tree type, Set<String> typeVars) {
    if (type == null) {
      return "*";
    }
    return switch (type.getKind()) {
      case PRIMITIVE_TYPE -> type.toString();
      case ARRAY_TYPE -> normalize(((com.sun.source.tree.ArrayTypeTree) type).getType(), typeVars) + "[]";
      case PARAMETERIZED_TYPE -> normalize(((com.sun.source.tree.ParameterizedTypeTree) type).getType(), typeVars);
      case IDENTIFIER -> {
        String name = ((com.sun.source.tree.IdentifierTree) type).getName().toString();
        yield typeVars.contains(name) ? "*" : name;
      }
      case MEMBER_SELECT -> ((com.sun.source.tree.MemberSelectTree) type).getIdentifier().toString();
      case ANNOTATED_TYPE -> normalize(((com.sun.source.tree.AnnotatedTypeTree) type).getUnderlyingType(), typeVars);
      default -> "*";
    };
  }

  @Override
  public void close() {
    try {
      manager.close();
      if (zip != null) {
        zip.close();
      }
    } catch (IOException e) {
      // Closing at shutdown; nothing left to do.
    }
  }
}
