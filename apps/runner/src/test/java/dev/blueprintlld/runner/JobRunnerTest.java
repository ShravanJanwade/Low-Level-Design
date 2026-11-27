package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** End-to-end checks that spawn real sandbox JVMs through JobRunner. */
@DisplayName("JobRunner, end to end")
class JobRunnerTest {
  private static final String ADDER =
      "package calc;\n\npublic final class Adder {\n  public int add(int a, int b) {\n    return a + b;\n  }\n}\n";

  @TempDir Path workRoot;

  private JobRunner runner(long timeoutMs) {
    String classpath = System.getProperty("runner.sandboxClasspath");
    assertNotNull(classpath, "Gradle passes -Drunner.sandboxClasspath to the test JVM");
    Path java = Path.of(System.getProperty("java.home"), "bin",
        System.getProperty("os.name").toLowerCase().contains("win") ? "java.exe" : "java");
    RunnerConfig config = new RunnerConfig("127.0.0.1", 0, AllowedOrigins.parse(null), 1,
        classpath, null, java, workRoot, timeoutMs);
    return new JobRunner(config);
  }

  private static RunRequest request(RunRequest.Mode mode, RunRequest.SourceFile... files) {
    return new RunRequest(mode, List.of(files), null, 17, List.of(), null);
  }

  private static RunRequest.SourceFile main(String path, String source) {
    return new RunRequest.SourceFile(path, source, RunRequest.Role.MAIN);
  }

  private static RunRequest.SourceFile test(String path, String source) {
    return new RunRequest.SourceFile(path, source, RunRequest.Role.TEST);
  }

  private boolean workRootIsEmpty() throws IOException {
    try (Stream<Path> entries = Files.list(workRoot)) {
      return entries.findAny().isEmpty();
    }
  }

  @Test
  @DisplayName("runs tests and reports a failure with expected and actual values")
  @SuppressWarnings("unchecked")
  void reportsFailures() throws IOException {
    String testSource = "package calc;\n\nimport static org.junit.jupiter.api.Assertions.assertEquals;\n\n"
        + "import org.junit.jupiter.api.DisplayName;\nimport org.junit.jupiter.api.Test;\n\n"
        + "class AdderTest {\n  @Test\n  @DisplayName(\"adds two numbers\")\n  void adds() {\n"
        + "    assertEquals(5, new Adder().add(2, 2));\n  }\n}\n";
    Map<String, Object> response = runner(20_000).execute(request(RunRequest.Mode.TEST,
        main("calc/Adder.java", ADDER), test("calc/AdderTest.java", testSource)));

    assertEquals("ok", response.get("status"));
    Map<String, Object> result = ((List<Map<String, Object>>) response.get("tests")).get(0);
    assertEquals("adds two numbers", result.get("displayName"));
    assertEquals("failed", result.get("status"));
    assertEquals("5", result.get("expected"));
    assertEquals("4", result.get("actual"));
    assertEquals(Map.of("path", "calc/AdderTest.java", "line", 12L), result.get("location"));
    assertTrue(workRootIsEmpty(), "the work folder is deleted after the run");
  }

  @Test
  @DisplayName("reports compile errors with javac's code, path, line and column")
  @SuppressWarnings("unchecked")
  void reportsCompileErrors() {
    String broken = "package calc;\n\npublic class Main {\n  public static void main(String[] args) {\n"
        + "    System.out.println(missing);\n  }\n}\n";
    Map<String, Object> response =
        runner(20_000).execute(request(RunRequest.Mode.RUN, main("calc/Main.java", broken)));

    assertEquals("compile-error", response.get("status"));
    Map<String, Object> compile = (Map<String, Object>) response.get("compile");
    Map<String, Object> diagnostic = ((List<Map<String, Object>>) compile.get("diagnostics")).get(0);
    assertEquals("compiler.err.cant.resolve.location", diagnostic.get("code"));
    assertEquals("calc/Main.java", diagnostic.get("path"));
    assertEquals(5L, diagnostic.get("line"));
    assertEquals(24L, diagnostic.get("column"));
  }

  @Test
  @DisplayName("stops a program that runs past the time limit and cleans up")
  void timesOut() throws IOException {
    String loop = "package calc;\n\npublic class Main {\n  public static void main(String[] args) {\n"
        + "    System.out.println(\"looping\");\n    while (true) {\n      Thread.onSpinWait();\n    }\n  }\n}\n";
    Map<String, Object> response =
        runner(3_000).execute(request(RunRequest.Mode.RUN, main("calc/Main.java", loop)));

    assertEquals("timeout", response.get("status"));
    assertEquals(true, response.get("timedOut"));
    assertEquals("looping\n", response.get("stdout"));
    assertTrue(workRootIsEmpty(), "the work folder is deleted after a timeout");
  }
}
