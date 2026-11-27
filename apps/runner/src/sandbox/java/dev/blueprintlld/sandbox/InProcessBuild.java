package dev.blueprintlld.sandbox;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintStream;
import java.lang.reflect.Method;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicReference;

/** Compiles one set of trusted content sources in-process and runs their tests and main method. */
final class InProcessBuild implements AutoCloseable {
  private static final long MAIN_TIMEOUT_MS = 10_000;

  private final JavaCompile.Outcome outcome;
  private final SourceMap sources;
  private final URLClassLoader loader;

  private InProcessBuild(JavaCompile.Outcome outcome, SourceMap sources, URLClassLoader loader) {
    this.outcome = outcome;
    this.sources = sources;
    this.loader = loader;
  }

  /** Compiles {@code files} into a fresh folder under {@code scratch}. */
  static InProcessBuild compile(List<JavaCompile.Source> files, Path scratch, int release)
      throws IOException {
    Path classes = Files.createTempDirectory(scratch, "classes-");
    String classpath = System.getProperty("java.class.path");
    JavaCompile.Outcome outcome = JavaCompile.compile(files, classes, classpath, release);
    Map<String, String> roles = new LinkedHashMap<>();
    files.forEach(file -> roles.put(file.path(), file.role()));
    URL url = classes.toUri().toURL();
    URLClassLoader loader = new URLClassLoader(new URL[] {url}, InProcessBuild.class.getClassLoader());
    return new InProcessBuild(outcome, new SourceMap(outcome.classToPath(), roles), loader);
  }

  JavaCompile.Outcome outcome() {
    return outcome;
  }

  SourceMap sources() {
    return sources;
  }

  /** Runs the tests declared in files with the given roles; their console output is discarded. */
  List<Map<String, Object>> runTests(Set<String> roles, TestRun.Repeat repeat) {
    List<Class<?>> classes = new ArrayList<>();
    for (String name : sources.topLevelClasses(roles)) {
      try {
        classes.add(Class.forName(name, false, loader));
      } catch (ClassNotFoundException | LinkageError e) {
        throw new IllegalStateException("Compiled class " + name + " could not be loaded", e);
      }
    }
    Thread current = Thread.currentThread();
    ClassLoader previous = current.getContextClassLoader();
    PrintStream originalOut = System.out;
    PrintStream originalErr = System.err;
    PrintStream discard = new PrintStream(new ByteArrayOutputStream(), true, StandardCharsets.UTF_8);
    current.setContextClassLoader(loader);
    System.setOut(discard);
    System.setErr(discard);
    try {
      return TestRun.run(classes, sources, repeat, null);
    } finally {
      System.setOut(originalOut);
      System.setErr(originalErr);
      current.setContextClassLoader(previous);
    }
  }

  /**
   * Picks the class to run: {@code preferred} when given, else the only class named {@code Main}
   * with a main method, else (when {@code anyName}) the only class with a main method.
   */
  String findMainClass(Set<String> roles, String preferred, boolean anyName) {
    if (preferred != null) {
      return preferred;
    }
    List<String> candidates = Mains.classesWithMain(sources.topLevelClasses(roles), loader);
    List<String> named =
        candidates.stream().filter(name -> simpleName(name).equals("Main")).toList();
    if (named.size() == 1) {
      return named.get(0);
    }
    return anyName && candidates.size() == 1 ? candidates.get(0) : null;
  }

  /** Runs {@code mainClass} on its own thread with System.out and System.err captured. */
  MainRun runMain(String mainClass) {
    Method main;
    try {
      main = Mains.mainMethod(Class.forName(mainClass, false, loader));
    } catch (ClassNotFoundException | LinkageError e) {
      return MainRun.failed("Class " + mainClass + " could not be loaded: " + e);
    }
    if (main == null) {
      return MainRun.failed(mainClass + " has no public static void main(String[] args) method");
    }
    return capture(main);
  }

  private MainRun capture(Method main) {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    ByteArrayOutputStream err = new ByteArrayOutputStream();
    AtomicReference<Throwable> thrown = new AtomicReference<>();
    Thread thread = new Thread(() -> invokeQuietly(main, thrown), "main");
    thread.setDaemon(true);
    thread.setContextClassLoader(loader);
    PrintStream originalOut = System.out;
    PrintStream originalErr = System.err;
    System.setOut(new PrintStream(out, true, StandardCharsets.UTF_8));
    System.setErr(new PrintStream(err, true, StandardCharsets.UTF_8));
    try {
      thread.start();
      thread.join(MAIN_TIMEOUT_MS);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    } finally {
      System.out.flush();
      System.err.flush();
      System.setOut(originalOut);
      System.setErr(originalErr);
    }
    return MainRun.of(text(out), text(err), problemOf(thread, thrown.get()));
  }

  private String problemOf(Thread thread, Throwable thrown) {
    if (thread.isAlive()) {
      return "main did not finish within " + MAIN_TIMEOUT_MS / 1000 + " seconds";
    }
    if (thrown == null) {
      return null;
    }
    Map<String, Object> location = sources.location(thrown);
    return "main threw " + thrown + (location == null ? "" : " at " + location.get("path") + ":"
        + location.get("line"));
  }

  private static void invokeQuietly(Method main, AtomicReference<Throwable> thrown) {
    try {
      Mains.invoke(main);
    } catch (Throwable t) {
      thrown.set(t);
    }
  }

  private static String text(ByteArrayOutputStream bytes) {
    return bytes.toString(StandardCharsets.UTF_8).replace("\r\n", "\n");
  }

  private static String simpleName(String className) {
    return className.substring(className.lastIndexOf('.') + 1);
  }

  @Override
  public void close() throws IOException {
    loader.close();
  }

  /** What a main method printed, and why it failed when it did. */
  record MainRun(String stdout, String stderr, String problem) {
    static MainRun of(String stdout, String stderr, String problem) {
      return new MainRun(stdout, stderr, problem);
    }

    static MainRun failed(String problem) {
      return new MainRun("", "", problem);
    }
  }
}
