package dev.blueprintlld.sandbox;

import java.io.IOException;
import java.io.StringWriter;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.FileObject;
import javax.tools.ForwardingJavaFileManager;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.StandardLocation;
import javax.tools.ToolProvider;

/** Compiles submitted Java files with the JDK's javax.tools compiler and reports diagnostics as data. */
public final class JavaCompile {

  /** One file to compile: its request path, its role and where it lives on disk. */
  public record Source(String path, String role, Path file) {}

  /** The result of one compilation, plus which submitted file produced each class. */
  public record Outcome(
      boolean ok, List<Map<String, Object>> diagnostics, Map<String, String> classToPath) {

    /** The {@code compile} object of the runner API. */
    public Map<String, Object> toJson() {
      Map<String, Object> json = new LinkedHashMap<>();
      json.put("ok", ok);
      json.put("diagnostics", diagnostics);
      return json;
    }
  }

  private JavaCompile() {}

  /** Compiles {@code sources} into {@code classesDir} against {@code classpath}. */
  public static Outcome compile(List<Source> sources, Path classesDir, String classpath, int release)
      throws IOException {
    JavaCompiler compiler = ToolProvider.getSystemJavaCompiler();
    if (compiler == null) {
      throw new IllegalStateException("No Java compiler found: the runner needs a JDK, not a JRE");
    }
    Files.createDirectories(classesDir);
    DiagnosticCollector<JavaFileObject> collector = new DiagnosticCollector<>();
    try (StandardJavaFileManager standard =
        compiler.getStandardFileManager(collector, Locale.US, StandardCharsets.UTF_8)) {
      standard.setLocation(StandardLocation.CLASS_OUTPUT, List.of(classesDir.toFile()));
      Map<URI, String> uriToPath = new HashMap<>();
      List<JavaFileObject> units = new ArrayList<>();
      for (Source source : sources) {
        for (JavaFileObject unit : standard.getJavaFileObjectsFromPaths(List.of(source.file()))) {
          uriToPath.put(unit.toUri().normalize(), source.path());
          units.add(unit);
        }
      }
      RecordingFileManager files = new RecordingFileManager(standard, uriToPath);
      boolean ok = units.isEmpty() || run(compiler, files, collector, units, classpath, release);
      return new Outcome(ok, diagnostics(collector, uriToPath), Map.copyOf(files.classToPath));
    }
  }

  private static boolean run(
      JavaCompiler compiler,
      RecordingFileManager files,
      DiagnosticCollector<JavaFileObject> collector,
      List<JavaFileObject> units,
      String classpath,
      int release) {
    List<String> options =
        List.of(
            "--release", String.valueOf(release),
            "-proc:none",
            "-g",
            "-encoding", "UTF-8",
            "-Xmaxerrs", "100",
            "-classpath", classpath);
    StringWriter stray = new StringWriter();
    return Boolean.TRUE.equals(
        compiler.getTask(stray, files, collector, options, null, units).call());
  }

  private static List<Map<String, Object>> diagnostics(
      DiagnosticCollector<JavaFileObject> collector, Map<URI, String> uriToPath) {
    List<Map<String, Object>> result = new ArrayList<>();
    for (Diagnostic<? extends JavaFileObject> d : collector.getDiagnostics()) {
      if (d.getKind() == Diagnostic.Kind.ERROR
          || d.getKind() == Diagnostic.Kind.WARNING
          || d.getKind() == Diagnostic.Kind.MANDATORY_WARNING) {
        result.add(toJson(d, uriToPath));
      }
    }
    return result;
  }

  private static Map<String, Object> toJson(
      Diagnostic<? extends JavaFileObject> d, Map<URI, String> uriToPath) {
    Map<String, Object> json = new LinkedHashMap<>();
    JavaFileObject source = d.getSource();
    json.put("path", source == null ? null : uriToPath.get(source.toUri().normalize()));
    json.put("line", d.getLineNumber() == Diagnostic.NOPOS ? null : d.getLineNumber());
    json.put("column", d.getColumnNumber() == Diagnostic.NOPOS ? null : d.getColumnNumber());
    json.put("severity", d.getKind() == Diagnostic.Kind.ERROR ? "error" : "warning");
    json.put("code", d.getCode());
    json.put("message", d.getMessage(Locale.US));
    return json;
  }

  /** Records which source file each class file came from, using javac's "sibling" hint. */
  private static final class RecordingFileManager
      extends ForwardingJavaFileManager<StandardJavaFileManager> {
    private final Map<URI, String> uriToPath;
    private final Map<String, String> classToPath = new ConcurrentHashMap<>();

    RecordingFileManager(StandardJavaFileManager delegate, Map<URI, String> uriToPath) {
      super(delegate);
      this.uriToPath = uriToPath;
    }

    @Override
    public JavaFileObject getJavaFileForOutput(
        Location location, String className, JavaFileObject.Kind kind, FileObject sibling)
        throws IOException {
      if (sibling != null && kind == JavaFileObject.Kind.CLASS) {
        String path = uriToPath.get(sibling.toUri().normalize());
        if (path != null) {
          classToPath.put(className, path);
        }
      }
      return super.getJavaFileForOutput(location, className, kind, sibling);
    }
  }
}
