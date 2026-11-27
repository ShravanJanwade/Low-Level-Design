package dev.blueprintlld.sandbox.analysis;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import javax.tools.JavaCompiler;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;

/**
 * What every request shares: the JDK's compiler, a warm file manager per release, the index of
 * importable types and the documentation read from the JDK's src.zip. Used by one thread at a time.
 */
final class Env implements AutoCloseable {
  private final JavaCompiler compiler;
  private final String classpath;
  private final Map<Integer, StandardJavaFileManager> managers = new HashMap<>();
  private final Map<Integer, StandardJavaFileManager> modelManagers = new HashMap<>();
  private final Map<Integer, Session> models = new HashMap<>();
  private final Map<Integer, TypeIndex> indexes = new HashMap<>();
  private final Docs docs;
  private Session cached;

  /** {@code classpath} is what learner code compiles against: JUnit, never the runner itself. */
  Env(String classpath) {
    this.compiler = ToolProvider.getSystemJavaCompiler();
    if (compiler == null) {
      throw new IllegalStateException("No Java compiler found: the runner needs a JDK, not a JRE");
    }
    this.classpath = classpath;
    this.docs = new Docs(compiler);
  }

  JavaCompiler compiler() {
    return compiler;
  }

  Docs docs() {
    return docs;
  }

  /** The file manager for requests compiled with {@code --release release}, kept warm. */
  StandardJavaFileManager fileManager(int release) {
    return managers.computeIfAbsent(release, r -> compiler.getStandardFileManager(null, Locale.US, StandardCharsets.UTF_8));
  }

  /** The javac options for analysis: the same release and classpath as a run, and no processors. */
  List<String> options(int release) {
    return List.of(
        "--release", String.valueOf(release),
        "-proc:none",
        "-Xmaxerrs", "500",
        "-Xmaxwarns", "200",
        "-XDshould-stop.ifError=FLOW",
        "-XDshould-stop.ifNoError=FLOW",
        "-classpath", classpath);
  }

  /**
   * A long-lived session with no files, for looking up JDK and library types outside a request
   * (documentation of inherited methods, the type index). It has its own file manager.
   */
  Session model(int release) {
    return models.computeIfAbsent(release, r -> {
      StandardJavaFileManager manager =
          modelManagers.computeIfAbsent(r, x -> compiler.getStandardFileManager(null, Locale.US, StandardCharsets.UTF_8));
      // javac refuses a task with no sources at all, so the model holds one empty class.
      SourceFile placeholder = new SourceFile("bpmodel/Model.java", "package bpmodel;\n\nclass Model {\n}\n", "main", false);
      return Session.openWith(this, manager, List.of(placeholder), r).analyze();
    });
  }

  /** The importable JDK and JUnit types for {@code release}, built on first use. */
  TypeIndex index(int release) {
    return indexes.computeIfAbsent(release, r -> TypeIndex.build(model(r)));
  }

  /**
   * A session for {@code files}, reusing the last one when nothing changed, so a hover or a jump
   * right after the live error check costs no new compilation.
   */
  Session session(List<SourceFile> files, int release) {
    if (cached != null && cached.matches(files, release)) {
      return cached;
    }
    cached = Session.open(this, files, release, Map.of());
    return cached;
  }

  /** A one-off session with some files patched (for completion at a half-typed position). */
  Session patched(List<SourceFile> files, int release, Map<String, String> replaced) {
    return Session.open(this, files, release, replaced);
  }

  @Override
  public void close() {
    for (StandardJavaFileManager manager : managers.values()) {
      closeQuietly(manager);
    }
    for (StandardJavaFileManager manager : modelManagers.values()) {
      closeQuietly(manager);
    }
    docs.close();
  }

  private static void closeQuietly(StandardJavaFileManager manager) {
    try {
      manager.close();
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }
}
