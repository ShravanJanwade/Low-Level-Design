package dev.blueprintlld.runner;

import java.io.File;
import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Runner settings, read once at startup from environment variables and system properties.
 *
 * @param host the address to bind ({@code RUNNER_HOST}, default 127.0.0.1)
 * @param port the port to listen on ({@code RUNNER_PORT}, else {@code PORT} as hosting platforms
 *     set it, default 8787)
 * @param origins which browser origins may call the runner ({@code RUNNER_ALLOWED_ORIGINS})
 * @param maxConcurrent how many runs execute at once ({@code RUNNER_MAX_CONCURRENT}, default 2)
 * @param sandboxClasspath the child JVM's classpath ({@code RUNNER_SANDBOX_CLASSPATH})
 * @param sandboxUser the user child processes run as, or null to keep the service's own user
 * @param javaBinary the {@code java} executable used for child JVMs
 * @param workRoot where per-run work folders are created ({@code RUNNER_WORK_DIR})
 * @param timeoutMs wall-time limit per run ({@code RUNNER_TIMEOUT_MS}, default 10000)
 */
record RunnerConfig(
    String host,
    int port,
    AllowedOrigins origins,
    int maxConcurrent,
    String sandboxClasspath,
    String sandboxUser,
    Path javaBinary,
    Path workRoot,
    long timeoutMs) {

  static final String VERSION = "0.1.0";

  /** Reads the configuration from the environment, failing fast on unusable values. */
  static RunnerConfig fromEnvironment() {
    return new RunnerConfig(
        env("RUNNER_HOST", "127.0.0.1"),
        Integer.parseInt(env("RUNNER_PORT", env("PORT", "8787"))),
        AllowedOrigins.parse(env("RUNNER_ALLOWED_ORIGINS", null)),
        Integer.parseInt(env("RUNNER_MAX_CONCURRENT", "2")),
        findSandboxClasspath(),
        effectiveSandboxUser(env("RUNNER_SANDBOX_USER", null)),
        findJavaBinary(),
        Path.of(env("RUNNER_WORK_DIR", Path.of(System.getProperty("java.io.tmpdir"), "blueprint-runner").toString())),
        Long.parseLong(env("RUNNER_TIMEOUT_MS", "10000")));
  }

  private static String env(String name, String fallback) {
    String value = System.getenv(name);
    return value == null || value.isBlank() ? fallback : value.trim();
  }

  private static String effectiveSandboxUser(String requested) {
    if (requested == null) {
      return null;
    }
    if (!"root".equals(System.getProperty("user.name"))) {
      System.err.println("RUNNER_SANDBOX_USER is set, but the service is not running as root, so "
          + "child processes run as the service's own user.");
      return null;
    }
    if (!canSwitchTo(requested)) {
      System.err.println("RUNNER_SANDBOX_USER is " + requested + ", but this host doesn't allow switching to it "
          + "(setpriv failed), so child processes run as the service's own user. A Docker container needs "
          + "the SETUID and SETGID capabilities for the switch.");
      return null;
    }
    return requested;
  }

  /**
   * Whether setpriv can drop to {@code user} here, with the flags every run uses. Some hosting
   * platforms remove the capabilities it needs; finding out at startup beats failing every run.
   */
  private static boolean canSwitchTo(String user) {
    try {
      Process probe = new ProcessBuilder("setpriv", "--reuid=" + user, "--regid=" + user, "--clear-groups",
          "--no-new-privs", "--inh-caps=-all", "true")
          .redirectOutput(ProcessBuilder.Redirect.DISCARD)
          .redirectError(ProcessBuilder.Redirect.DISCARD)
          .start();
      if (!probe.waitFor(10, TimeUnit.SECONDS)) {
        probe.destroyForcibly();
        return false;
      }
      return probe.exitValue() == 0;
    } catch (IOException e) {
      return false;
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return false;
    }
  }

  private static Path findJavaBinary() {
    boolean windows = System.getProperty("os.name").toLowerCase().contains("win");
    return Path.of(System.getProperty("java.home"), "bin", windows ? "java.exe" : "java");
  }

  private static String findSandboxClasspath() {
    String configured = env("RUNNER_SANDBOX_CLASSPATH", System.getProperty("runner.sandboxClasspath"));
    if (configured != null && !configured.isBlank()) {
      return configured;
    }
    return installedSandboxClasspath();
  }

  /** The jars in {@code lib/sandbox} next to the service's own jar, as laid out by installDist. */
  private static String installedSandboxClasspath() {
    try {
      Path ownJar = Path.of(RunnerConfig.class.getProtectionDomain().getCodeSource().getLocation().toURI());
      Path sandboxDir = ownJar.getParent().resolve("sandbox");
      try (Stream<Path> jars = Files.list(sandboxDir)) {
        String classpath = jars.filter(path -> path.toString().endsWith(".jar"))
            .sorted()
            .map(Path::toString)
            .collect(Collectors.joining(File.pathSeparator));
        if (classpath.isEmpty()) {
          throw new IllegalStateException("No jars in " + sandboxDir);
        }
        return classpath;
      }
    } catch (IOException | URISyntaxException | RuntimeException e) {
      throw new IllegalStateException("Could not find the sandbox classpath. Run the installed "
          + "distribution (gradlew -p apps/runner installDist) or set RUNNER_SANDBOX_CLASSPATH.", e);
    }
  }
}
