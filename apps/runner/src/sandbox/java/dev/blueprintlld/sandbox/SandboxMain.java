package dev.blueprintlld.sandbox;

import java.io.BufferedWriter;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.lang.reflect.Method;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Entry point of the child JVM: compiles the job's sources, then runs main or the JUnit tests. */
public final class SandboxMain {
  /** Exit code when the program threw an exception. */
  public static final int EXIT_RUNTIME_ERROR = 1;

  /** Exit code when the sources did not compile. */
  public static final int EXIT_COMPILE_ERROR = 2;

  /** Exit code when the job cannot run as asked (for example, no main method); see run.json. */
  public static final int EXIT_REJECTED = 3;

  private SandboxMain() {}

  /** Runs the job in {@code args[0]}, the work directory prepared by the service. */
  public static void main(String[] args) throws Exception {
    Path work = Path.of(args[0]);
    Path out = work.resolve("out");
    Job job = Job.read(work);
    JavaCompile.Outcome compiled =
        JavaCompile.compile(
            job.sources(),
            out.resolve("classes"),
            System.getProperty("java.class.path"),
            job.release());
    writeAtomically(out.resolve("compile.json"), Json.write(compiled.toJson()));
    if (!compiled.ok()) {
      System.exit(EXIT_COMPILE_ERROR);
    }
    URL classes = out.resolve("classes").toUri().toURL();
    URLClassLoader loader = new URLClassLoader(new URL[] {classes}, SandboxMain.class.getClassLoader());
    Thread.currentThread().setContextClassLoader(loader);
    SourceMap sources = new SourceMap(compiled.classToPath(), job.roles());
    if ("run".equals(job.mode())) {
      runProgram(job, sources, loader, out);
    } else {
      runTests(job, sources, loader, out);
    }
  }

  private static void runProgram(Job job, SourceMap sources, ClassLoader loader, Path out)
      throws IOException {
    String mainClass = job.mainClass() != null ? job.mainClass() : onlyMain(sources, loader, out);
    Method main = resolveMain(mainClass, sources, loader, out);
    try {
      Mains.invoke(main);
    } catch (Throwable failure) {
      Mains.printUncaught(failure);
      System.exit(EXIT_RUNTIME_ERROR);
    }
  }

  private static String onlyMain(SourceMap sources, ClassLoader loader, Path out)
      throws IOException {
    List<String> candidates =
        Mains.classesWithMain(sources.topLevelClasses(Set.of("main")), loader);
    if (candidates.isEmpty()) {
      reject(out, "No class declares public static void main(String[] args). "
          + "Add one to the class you want to run.");
    }
    if (candidates.size() > 1) {
      reject(out, "Several classes declare a main method (" + String.join(", ", candidates)
          + "). Choose which one to run.");
    }
    return candidates.get(0);
  }

  private static Method resolveMain(
      String mainClass, SourceMap sources, ClassLoader loader, Path out) throws IOException {
    Method main = null;
    if (sources.pathOf(mainClass) != null) {
      try {
        main = Mains.mainMethod(Class.forName(mainClass, false, loader));
      } catch (ClassNotFoundException | LinkageError e) {
        reject(out, "Class " + mainClass + " could not be loaded: " + e);
      }
      if (main == null) {
        reject(out, mainClass + " has no public static void main(String[] args) method.");
      }
    } else {
      reject(out, "Class " + mainClass + " is not among the submitted files.");
    }
    return main;
  }

  private static void runTests(Job job, SourceMap sources, ClassLoader loader, Path out)
      throws IOException {
    List<Map<String, Object>> results = new ArrayList<>();
    List<Class<?>> classes = new ArrayList<>();
    for (String name : classesInRoleOrder(sources, job.runRoles())) {
      try {
        classes.add(Class.forName(name, false, loader));
      } catch (ClassNotFoundException | LinkageError e) {
        results.add(loadFailure(name, e, sources));
      }
    }
    try (BufferedWriter writer = Files.newBufferedWriter(out.resolve("tests.jsonl"))) {
      TestRun.Sink sink = entry -> appendLine(writer, entry);
      results.forEach(sink::accept);
      results.addAll(TestRun.run(classes, sources, job.repeat(), sink));
    }
    writeAtomically(out.resolve("tests.json"), Json.write(results));
    System.out.flush();
    System.err.flush();
    System.exit(0);
  }

  /** Visible tests first, then hidden tests, then design checks; by class name within a role. */
  private static List<String> classesInRoleOrder(SourceMap sources, Set<String> runRoles) {
    List<String> names = new ArrayList<>();
    for (String role : List.of("test", "hidden", "design")) {
      if (runRoles.contains(role)) {
        names.addAll(sources.topLevelClasses(Set.of(role)));
      }
    }
    return names;
  }

  private static Map<String, Object> loadFailure(String name, Throwable error, SourceMap sources) {
    Map<String, Object> entry = new LinkedHashMap<>();
    String simpleName = name.substring(name.lastIndexOf('.') + 1);
    entry.put("id", "class:" + name);
    entry.put("className", name);
    entry.put("classDisplayName", simpleName);
    entry.put("methodName", null);
    entry.put("displayName", simpleName + " could not be loaded");
    entry.put("role", sources.roleOf(name));
    entry.put("status", "failed");
    entry.put("message", error.toString());
    entry.put("exceptionClass", error.getClass().getName());
    entry.put("location", null);
    entry.put("stackTrace", sources.trimmedTrace(error));
    entry.put("durationMs", 0);
    entry.put("runs", 1);
    entry.put("passedRuns", 0);
    return entry;
  }

  private static void appendLine(BufferedWriter writer, Map<String, Object> entry) {
    try {
      writer.write(Json.write(entry));
      writer.newLine();
      writer.flush();
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  private static void reject(Path out, String message) throws IOException {
    writeAtomically(out.resolve("run.json"), Json.write(Map.of("error", message)));
    System.exit(EXIT_REJECTED);
  }

  /** Writes a file through a temporary sibling, so readers never see half a file. */
  static void writeAtomically(Path target, String content) throws IOException {
    Path temp = target.resolveSibling(target.getFileName() + ".part");
    Files.writeString(temp, content, StandardCharsets.UTF_8);
    Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
  }
}
