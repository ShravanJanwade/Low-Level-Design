package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.WorkFiles;
import java.io.IOException;
import java.nio.file.Path;
import java.util.Map;

/** Runs one validated request in a fresh work folder and a sandboxed child JVM, then cleans up. */
final class JobRunner {
  private final RunnerConfig config;

  JobRunner(RunnerConfig config) {
    this.config = config;
  }

  /** Executes the request and returns the API.md response; the work folder is always deleted. */
  Map<String, Object> execute(RunRequest request) {
    long started = System.nanoTime();
    long timeoutMs = timeoutFor(request);
    Path work = null;
    Map<String, Object> response;
    try {
      work = WorkFolder.prepare(config.workRoot(), request);
      ChildProcess.Result child = ChildProcess.run(config, work, timeoutMs);
      response = RunResponse.fromChild(request, work, child, timeoutMs);
    } catch (IOException | RuntimeException e) {
      response = RunResponse.internalError(request.mode(), timeoutMs, e);
    } finally {
      if (work != null && !WorkFiles.deleteRecursively(work)) {
        System.err.println("Could not delete the work folder " + work);
      }
    }
    response.put("durationMs", (System.nanoTime() - started) / 1_000_000);
    return response;
  }

  /** The base limit, tripled when tagged tests are repeated. */
  long timeoutFor(RunRequest request) {
    boolean repeating = request.repeat() != null && request.repeat().runs() > 1;
    return repeating ? config.timeoutMs() * Limits.REPEAT_TIMEOUT_FACTOR : config.timeoutMs();
  }
}
