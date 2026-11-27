package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Builds the API.md response from what the child JVM left in the work folder. */
final class RunResponse {
  private RunResponse() {}

  /** The response for a run that reached the child JVM. */
  static Map<String, Object> fromChild(
      RunRequest request, Path work, ChildProcess.Result child, long timeoutMs) {
    Path out = work.resolve("out");
    Map<String, Object> compile = readObject(out.resolve("compile.json"));
    Map<String, Object> rejection = readObject(out.resolve("run.json"));
    boolean testsComplete = Files.isRegularFile(out.resolve("tests.json"));
    boolean compiled = compile != null && Boolean.TRUE.equals(compile.get("ok"));
    List<Object> tests = compiled ? readTests(out) : new ArrayList<>();
    if (compiled && request.mode() != RunRequest.Mode.RUN) {
      tests.addAll(UnchangedChecks.evaluate(request));
    }
    Outcome outcome = outcome(request, child, compile, rejection, testsComplete, timeoutMs);
    Map<String, Object> response = base(request.mode(), outcome.status(), timeoutMs, outcome.error());
    response.put("compile", compile != null ? compile : emptyCompile());
    response.put("stdout", child.stdout());
    response.put("stderr", child.stderr());
    response.put("outputTruncated", child.outputTruncated());
    response.put("exitCode", child.exitCode());
    response.put("tests", tests);
    response.put("summary", summary(tests));
    response.put("timedOut", child.timedOut());
    return response;
  }

  /** A response for a request refused before anything ran. */
  static Map<String, Object> rejected(RunRequest.Mode mode, String message) {
    return base(mode, "rejected", 0, message);
  }

  /** A response for a failure inside the runner itself. */
  static Map<String, Object> internalError(RunRequest.Mode mode, long timeoutMs, Exception error) {
    return base(mode, "internal-error", timeoutMs, "The runner failed: " + error);
  }

  private static Outcome outcome(
      RunRequest request,
      ChildProcess.Result child,
      Map<String, Object> compile,
      Map<String, Object> rejection,
      boolean testsComplete,
      long timeoutMs) {
    if (child.timedOut()) {
      return new Outcome("timeout", "The run took longer than " + timeoutMs / 1000
          + " seconds and was stopped. Look for an infinite loop, or a thread that never finishes.");
    }
    if (compile == null) {
      return new Outcome("internal-error", "The sandbox JVM stopped before compiling (exit code "
          + child.exitCode() + "). " + firstLine(child.stderr()));
    }
    if (!Boolean.TRUE.equals(compile.get("ok"))) {
      return new Outcome("compile-error", null);
    }
    if (rejection != null) {
      return new Outcome("rejected", String.valueOf(rejection.get("error")));
    }
    if (request.mode() == RunRequest.Mode.RUN) {
      return Integer.valueOf(0).equals(child.exitCode())
          ? new Outcome("ok", null)
          : new Outcome("runtime-error", "The program exited with code " + child.exitCode() + ".");
    }
    if (testsComplete) {
      return new Outcome("ok", null);
    }
    return new Outcome("runtime-error", "The test JVM stopped before all tests finished (exit code "
        + child.exitCode() + "). Did the code call System.exit?");
  }

  /** The response status and, when there is one, a plain-English error. */
  private record Outcome(String status, String error) {}

  private static Map<String, Object> base(
      RunRequest.Mode mode, String status, long timeoutMs, String error) {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("mode", mode.apiName());
    response.put("status", status);
    response.put("compile", emptyCompile());
    response.put("stdout", "");
    response.put("stderr", "");
    response.put("outputTruncated", false);
    response.put("exitCode", null);
    response.put("tests", List.of());
    response.put("summary", summary(List.of()));
    response.put("durationMs", 0);
    response.put("timedOut", false);
    response.put("limits", limits(timeoutMs));
    response.put("error", error);
    return response;
  }

  static Map<String, Object> limits(long timeoutMs) {
    Map<String, Object> limits = new LinkedHashMap<>();
    limits.put("timeoutMs", timeoutMs);
    limits.put("memoryMb", Limits.MEMORY_MB);
    return limits;
  }

  private static Map<String, Object> emptyCompile() {
    Map<String, Object> compile = new LinkedHashMap<>();
    compile.put("ok", false);
    compile.put("diagnostics", List.of());
    return compile;
  }

  private static Map<String, Object> summary(List<?> tests) {
    int passed = 0;
    int failed = 0;
    int skipped = 0;
    for (Object test : tests) {
      Object status = Json.asObject(test, "test").get("status");
      if ("passed".equals(status)) {
        passed++;
      } else if ("failed".equals(status)) {
        failed++;
      } else {
        skipped++;
      }
    }
    Map<String, Object> summary = new LinkedHashMap<>();
    summary.put("total", tests.size());
    summary.put("passed", passed);
    summary.put("failed", failed);
    summary.put("skipped", skipped);
    return summary;
  }

  /** Complete results when the child finished, else the incremental events written so far. */
  private static List<Object> readTests(Path out) {
    Path complete = out.resolve("tests.json");
    if (Files.isRegularFile(complete)) {
      try {
        return new ArrayList<>(Json.asArray(Json.parse(read(complete)), "tests"));
      } catch (IOException | IllegalArgumentException e) {
        return new ArrayList<>();
      }
    }
    return readEvents(out.resolve("tests.jsonl"));
  }

  private static List<Object> readEvents(Path events) {
    List<Object> tests = new ArrayList<>();
    if (!Files.isRegularFile(events)) {
      return tests;
    }
    try {
      for (String line : Files.readAllLines(events, StandardCharsets.UTF_8)) {
        if (!line.isBlank()) {
          tests.add(Json.parse(line));
        }
      }
    } catch (IOException | IllegalArgumentException e) {
      // A line cut off by a crash ends the list; the complete lines before it are kept.
    }
    return tests;
  }

  private static Map<String, Object> readObject(Path file) {
    if (!Files.isRegularFile(file)) {
      return null;
    }
    try {
      return Json.asObject(Json.parse(read(file)), file.getFileName().toString());
    } catch (IOException | IllegalArgumentException e) {
      return null;
    }
  }

  private static String read(Path file) throws IOException {
    return Files.readString(file, StandardCharsets.UTF_8);
  }

  private static String firstLine(String text) {
    String trimmed = text.strip();
    int newline = trimmed.indexOf('\n');
    return newline < 0 ? trimmed : trimmed.substring(0, newline);
  }
}
