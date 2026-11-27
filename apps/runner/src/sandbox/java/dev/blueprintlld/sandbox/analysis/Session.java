package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.CompilationUnitTree;
import com.sun.source.tree.ErroneousTree;
import com.sun.source.tree.MemberReferenceTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.TypeParameterTree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.DocTrees;
import com.sun.source.util.JavacTask;
import com.sun.source.util.SourcePositions;
import com.sun.source.util.TreePath;
import com.sun.source.util.TreePathScanner;
import java.io.IOException;
import java.io.PrintWriter;
import java.io.UncheckedIOException;
import java.io.Writer;
import java.net.URI;
import java.util.ArrayList;
import java.util.BitSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.lang.model.element.Element;
import javax.lang.model.element.TypeElement;
import javax.lang.model.util.Elements;
import javax.lang.model.util.Types;
import javax.tools.Diagnostic;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.StandardJavaFileManager;

/**
 * One parsed and attributed copy of the workspace: javac's trees, elements and types for every
 * file, plus the diagnostics javac reported. Built per request (or reused while the code is
 * unchanged), never shared between threads.
 */
final class Session {
  final int release;
  final JavacTask task;
  final DocTrees trees;
  final Elements elements;
  final Types types;
  final SourcePositions positions;
  final Map<String, Unit> units = new LinkedHashMap<>();
  final List<Diagnostic<? extends JavaFileObject>> diagnostics = new ArrayList<>();
  private final List<SourceFile> files;
  private final Map<String, MemorySource> byUri = new LinkedHashMap<>();
  private boolean analyzed;

  /** One file: what was sent, the text javac saw (possibly patched) and its tree. */
  record Unit(SourceFile file, String text, CompilationUnitTree tree, BitSet nonCode) {
    String path() {
      return file.path();
    }

    boolean test() {
      return "test".equals(file.role());
    }

    boolean readOnly() {
      return file.readOnly();
    }

    /** The package this file declares, or "" for the default package. */
    String packageName() {
      return tree.getPackageName() == null ? "" : tree.getPackageName().toString();
    }
  }

  /** A source held in memory, with a URI that ends in the real file name for javac's checks. */
  static final class MemorySource extends SimpleJavaFileObject {
    final String path;
    final String text;

    MemorySource(String path, String text) {
      super(URI.create("mem:///" + path), JavaFileObject.Kind.SOURCE);
      this.path = path;
      this.text = text;
    }

    @Override
    public CharSequence getCharContent(boolean ignoreEncodingErrors) {
      return text;
    }
  }

  private Session(
      Env env, StandardJavaFileManager manager, List<SourceFile> files, int release, Map<String, String> replaced) {
    this.release = release;
    this.files = files;
    List<MemorySource> sources = new ArrayList<>();
    for (SourceFile file : files) {
      sources.add(new MemorySource(file.path(), replaced.getOrDefault(file.path(), file.source())));
    }
    this.task = (JavacTask) env.compiler().getTask(
        new PrintWriter(Writer.nullWriter()), manager, diagnostics::add, env.options(release), null, sources);
    this.trees = DocTrees.instance(task);
    this.elements = task.getElements();
    this.types = task.getTypes();
    this.positions = trees.getSourcePositions();
    Map<String, SourceFile> byPath = new LinkedHashMap<>();
    files.forEach(file -> byPath.put(file.path(), file));
    for (MemorySource source : sources) {
      byUri.put(source.toUri().toString(), source);
    }
    try {
      for (CompilationUnitTree tree : task.parse()) {
        MemorySource source = byUri.get(tree.getSourceFile().toUri().toString());
        if (source != null) {
          units.put(source.path, new Unit(byPath.get(source.path), source.text, tree, Lexer.nonCode(source.text)));
        }
      }
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /** The request path of a file javac reports about (javac wraps the file objects it is given). */
  String pathOf(JavaFileObject file) {
    if (file == null) {
      return null;
    }
    MemorySource source = byUri.get(file.toUri().toString());
    return source == null ? null : source.path;
  }

  /** Parses {@code files}, with {@code replaced} standing in for the text of some of them. */
  static Session open(Env env, List<SourceFile> files, int release, Map<String, String> replaced) {
    return new Session(env, env.fileManager(release), files, release, replaced);
  }

  /** A session over {@code manager}, which only this session's thread may use. */
  static Session openWith(Env env, StandardJavaFileManager manager, List<SourceFile> files, int release) {
    return new Session(env, manager, files, release, Map.of());
  }

  /** Whether this session saw exactly these files, unpatched, for this release. */
  boolean matches(List<SourceFile> other, int otherRelease) {
    if (otherRelease != release || other.size() != files.size()) {
      return false;
    }
    for (int i = 0; i < other.size(); i++) {
      SourceFile a = files.get(i);
      SourceFile b = other.get(i);
      if (!a.path().equals(b.path()) || !a.source().equals(b.source()) || !a.role().equals(b.role())
          || a.readOnly() != b.readOnly()) {
        return false;
      }
    }
    for (Unit unit : units.values()) {
      if (!unit.text().equals(unit.file().source())) {
        return false;
      }
    }
    return true;
  }

  /** Attributes and flow-analyzes every file, once. */
  Session analyze() {
    if (!analyzed) {
      analyzed = true;
      try {
        task.analyze();
      } catch (IOException e) {
        throw new UncheckedIOException(e);
      }
    }
    return this;
  }

  Unit unit(String path) {
    Unit unit = units.get(path);
    if (unit == null) {
      throw new IllegalArgumentException("No file " + path + " in the request");
    }
    return unit;
  }

  Unit unitOf(CompilationUnitTree tree) {
    for (Unit unit : units.values()) {
      if (unit.tree() == tree) {
        return unit;
      }
    }
    return null;
  }

  /** The workspace file that declares {@code element}, or null for the JDK and libraries. */
  TreePath declaration(Element element) {
    if (element == null) {
      return null;
    }
    try {
      TreePath path = trees.getPath(element);
      return path != null && unitOf(path.getCompilationUnit()) != null ? path : null;
    } catch (RuntimeException e) {
      return null;
    }
  }

  long start(Unit unit, Tree tree) {
    return positions.getStartPosition(unit.tree(), tree);
  }

  long end(Unit unit, Tree tree) {
    return positions.getEndPosition(unit.tree(), tree);
  }

  /** The deepest tree whose source range holds {@code pos}. */
  TreePath pathAt(Unit unit, int pos) {
    CompilationUnitTree cu = unit.tree();
    TreePath[] deepest = {null};
    new TreePathScanner<Void, Void>() {
      @Override
      public Void scan(Tree tree, Void unused) {
        if (tree == null) {
          return null;
        }
        long start = positions.getStartPosition(cu, tree);
        long end = positions.getEndPosition(cu, tree);
        if (start == Diagnostic.NOPOS || end == Diagnostic.NOPOS) {
          return super.scan(tree, unused);
        }
        if (start <= pos && pos <= end) {
          deepest[0] = getCurrentPath() == null ? new TreePath(cu) : new TreePath(getCurrentPath(), tree);
          return super.scan(tree, unused);
        }
        return null;
      }

      @Override
      public Void visitErroneous(ErroneousTree node, Void unused) {
        return scan(node.getErrorTrees(), unused);
      }
    }.scan(cu, null);
    return deepest[0] == null ? new TreePath(cu) : deepest[0];
  }

  /**
   * The source range of the name a tree introduces or uses: an identifier, the last part of a
   * member select, or the name in a declaration. Null when javac kept no position for it.
   */
  int[] nameRange(Unit unit, TreePath path) {
    Tree tree = path.getLeaf();
    long start = start(unit, tree);
    long end = end(unit, tree);
    if (start < 0) {
      return null;
    }
    String text = unit.text();
    switch (tree.getKind()) {
      case IDENTIFIER -> {
        return end < 0 ? null : new int[] {(int) start, (int) end};
      }
      case MEMBER_SELECT -> {
        String name = ((MemberSelectTree) tree).getIdentifier().toString();
        return end < 0 ? null : new int[] {(int) end - name.length(), (int) end};
      }
      case MEMBER_REFERENCE -> {
        String name = ((MemberReferenceTree) tree).getName().toString();
        name = name.equals("<init>") ? "new" : name;
        return end < 0 ? null : new int[] {(int) end - name.length(), (int) end};
      }
      case TYPE_PARAMETER -> {
        String name = ((TypeParameterTree) tree).getName().toString();
        return new int[] {(int) start, (int) start + name.length()};
      }
      default -> {
        String name = declaredName(path);
        if (name == null) {
          return null;
        }
        long from = start;
        if (tree instanceof ClassTree c) {
          from = Math.max(from, end(unit, c.getModifiers()));
        } else if (tree instanceof MethodTree m) {
          long afterModifiers = Math.max(from, end(unit, m.getModifiers()));
          long afterType = m.getReturnType() == null ? -1 : end(unit, m.getReturnType());
          long afterTypeParams = m.getTypeParameters().isEmpty() ? -1
              : end(unit, m.getTypeParameters().get(m.getTypeParameters().size() - 1));
          from = Math.max(afterModifiers, Math.max(afterType, afterTypeParams));
        } else if (tree instanceof VariableTree v) {
          long afterModifiers = Math.max(from, end(unit, v.getModifiers()));
          long afterType = v.getType() == null ? -1 : end(unit, v.getType());
          from = afterType > afterModifiers && afterType <= (end < 0 ? Long.MAX_VALUE : end) ? afterType : afterModifiers;
        }
        int at = Lexer.findIdentifier(text, unit.nonCode(), name, (int) from, end < 0 ? text.length() : (int) end);
        if (at < 0 && from > start) {
          at = Lexer.findIdentifier(text, unit.nonCode(), name, (int) start, end < 0 ? text.length() : (int) end);
        }
        return at < 0 ? null : new int[] {at, at + name.length()};
      }
    }
  }

  /** The name a declaration tree introduces as written in the source (a constructor's class name). */
  static String declaredName(TreePath path) {
    Tree tree = path.getLeaf();
    if (tree instanceof ClassTree c) {
      return c.getSimpleName().toString();
    }
    if (tree instanceof MethodTree m) {
      if (m.getName().contentEquals("<init>")) {
        Tree parent = path.getParentPath() == null ? null : path.getParentPath().getLeaf();
        return parent instanceof ClassTree c ? c.getSimpleName().toString() : null;
      }
      return m.getName().toString();
    }
    if (tree instanceof VariableTree v) {
      return v.getName().toString();
    }
    return null;
  }

  /** Every top-level and nested type element declared in the workspace. */
  List<TypeElement> workspaceTypes() {
    List<TypeElement> result = new ArrayList<>();
    for (Unit unit : units.values()) {
      for (Tree decl : unit.tree().getTypeDecls()) {
        if (decl instanceof ClassTree) {
          collectTypes(new TreePath(new TreePath(unit.tree()), decl), result);
        }
      }
    }
    return result;
  }

  private void collectTypes(TreePath path, List<TypeElement> result) {
    if (trees.getElement(path) instanceof TypeElement type) {
      result.add(type);
    }
    for (Tree member : ((ClassTree) path.getLeaf()).getMembers()) {
      if (member instanceof ClassTree) {
        collectTypes(new TreePath(path, member), result);
      }
    }
  }
}
