package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Hashes;
import java.io.IOException;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

/** Starts the sandbox JVM for one work folder, enforces the wall-time limit and captures output. */
final class ChildProcess {
  private static final String SANDBOX_MAIN = "dev.blueprintlld.sandbox.SandboxMain";
  // The normal tiered JIT, not C1 alone (-XX:TieredStopAtLevel=1): Module 9 shows visibility bugs
  // that only the optimizing compiler produces (a stop flag read once and never again), and its
  // exercises are verified on a normal JVM, so learners' code must run under the same compilers.
  private static final List<String> JVM_FLAGS = List.of(
      "-Xmx256m",
      "-Xss1m",
      "-XX:MaxMetaspaceSize=128m",
      "-XX:ReservedCodeCacheSize=48m",
      "-XX:MaxDirectMemorySize=32m",
      "-XX:+UseSerialGC",
      "-XX:-UsePerfData",
      "-Djava.awt.headless=true",
      "-Dfile.encoding=UTF-8",
      "-Dstdout.encoding=UTF-8",
      "-Dstderr.encoding=UTF-8",
      "-Duser.language=en",
      "-Duser.country=US",
      "-Duser.timezone=UTC");

  private static final String ANALYSIS_MAIN = "dev.blueprintlld.sandbox.analysis.AnalysisWorker";
  /** javac's working set for a workspace stays well under this; deep trees need the larger stack. */
  private static final List<String> ANALYSIS_FLAGS = List.of(
      "-Xmx320m",
      "-Xss4m",
      "-XX:MaxMetaspaceSize=160m",
      "-XX:ReservedCodeCacheSize=64m",
      "-XX:+UseSerialGC",
      "-XX:-UsePerfData",
      "-Djava.awt.headless=true",
      "-Dfile.encoding=UTF-8",
      "-Dstdout.encoding=UTF-8",
      "-Dstderr.encoding=UTF-8",
      "-Duser.language=en",
      "-Duser.country=US");

  /** What the child printed and how it ended. */
  record Result(String stdout, String stderr, boolean outputTruncated, Integer exitCode, boolean timedOut) {}

  private ChildProcess() {}

  /** Runs the sandbox JVM on {@code work} and waits at most {@code timeoutMs}. */
  static Result run(RunnerConfig config, Path work, long timeoutMs) throws IOException {
    ProcessBuilder builder = new ProcessBuilder(command(config, work));
    builder.directory(work.resolve("out").toFile());
    minimalEnvironment(builder.environment(), work.resolve("out").resolve("tmp"));
    Process process = builder.start();
    process.getOutputStream().close();
    BoundedCapture out = BoundedCapture.start(process.getInputStream(), Limits.MAX_OUTPUT_BYTES, "child-stdout");
    BoundedCapture err = BoundedCapture.start(process.getErrorStream(), Limits.MAX_OUTPUT_BYTES, "child-stderr");
    boolean finished = waitFor(process, timeoutMs);
    if (!finished) {
      killTree(process);
    }
    String stdout = Hashes.normalizeLineEndings(out.text(Limits.OUTPUT_DRAIN_MS));
    String stderr = Hashes.normalizeLineEndings(err.text(Limits.OUTPUT_DRAIN_MS));
    Integer exitCode = finished ? process.exitValue() : null;
    return new Result(stdout, stderr, out.truncated() || err.truncated(), exitCode, !finished);
  }

  /** The command line, wrapped in setpriv when a separate sandbox user is configured. */
  static List<String> command(RunnerConfig config, Path work) {
    List<String> command = new ArrayList<>(userSwitch(config));
    command.add(config.javaBinary().toString());
    command.addAll(JVM_FLAGS);
    command.add("-Djava.io.tmpdir=" + work.resolve("out").resolve("tmp"));
    command.addAll(List.of("-cp", config.sandboxClasspath(), SANDBOX_MAIN, work.toString()));
    return command;
  }

  /**
   * The analysis worker's command line: the same user switch, classpath and minimal environment as
   * a run, so javac reads learner code exactly as it would compile it, as the sandbox user.
   */
  static List<String> analysisCommand(RunnerConfig config, Path folder) {
    List<String> command = new ArrayList<>(userSwitch(config));
    command.add(config.javaBinary().toString());
    command.addAll(ANALYSIS_FLAGS);
    command.add("-Djava.io.tmpdir=" + folder.resolve("tmp"));
    command.addAll(List.of("-cp", config.sandboxClasspath(), ANALYSIS_MAIN));
    return command;
  }

  private static List<String> userSwitch(RunnerConfig config) {
    if (config.sandboxUser() == null) {
      return List.of();
    }
    return List.of(
        "setpriv",
        "--reuid=" + config.sandboxUser(),
        "--regid=" + config.sandboxUser(),
        "--clear-groups",
        "--no-new-privs",
        "--inh-caps=-all",
        "sh", "-c", "umask 000; exec \"$0\" \"$@\"");
  }

  /** Replaces the inherited environment, so service secrets never reach learner code. */
  static void minimalEnvironment(Map<String, String> env, Path tmpFolder) {
    Map<String, String> inherited = Map.copyOf(env);
    env.clear();
    String tmp = tmpFolder.toString();
    env.put("HOME", tmp);
    env.put("LANG", "C.UTF-8");
    if (System.getProperty("os.name").toLowerCase().contains("win")) {
      for (String name : List.of("SystemRoot", "SYSTEMROOT", "windir", "ComSpec", "PATHEXT")) {
        if (inherited.containsKey(name)) {
          env.put(name, inherited.get(name));
        }
      }
      env.put("TEMP", tmp);
      env.put("TMP", tmp);
      env.put("PATH", inherited.getOrDefault("SystemRoot", "C:\\Windows") + "\\System32");
    } else {
      env.put("PATH", "/usr/local/bin:/usr/bin:/bin");
    }
  }

  private static boolean waitFor(Process process, long timeoutMs) {
    try {
      return process.waitFor(timeoutMs, TimeUnit.MILLISECONDS);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return false;
    }
  }

  /** Kills the child and everything it started. */
  private static void killTree(Process process) {
    process.descendants().forEach(ProcessHandle::destroyForcibly);
    process.destroyForcibly();
    try {
      process.waitFor(5, TimeUnit.SECONDS);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
    process.descendants().forEach(ProcessHandle::destroyForcibly);
  }
}
