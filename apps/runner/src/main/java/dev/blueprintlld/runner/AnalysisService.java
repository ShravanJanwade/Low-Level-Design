package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Serves {@code /analysis} through one long-lived child JVM (the analysis worker), so javac stays
 * warm and a completion takes tens of milliseconds. Requests go one at a time; a request still
 * waiting when a newer one of the same kind arrives is dropped, since its answer would be stale.
 * A worker that hangs or crashes is killed and restarted on the next request.
 */
final class AnalysisService implements AutoCloseable {
  private static final long START_TIMEOUT_MS = 90_000;
  private static final long REQUEST_TIMEOUT_MS = 15_000;
  private static final long QUEUE_WAIT_MS = 8_000;
  private static final long IDLE_STOP_MS = 30 * 60_000;
  private static final Set<String> REPLACEABLE = Set.of("complete", "signature", "hover", "diagnostics", "symbols", "doc",
      "actions");
  private static final String END = "\u0000end";

  private final RunnerConfig config;
  private final ReentrantLock lock = new ReentrantLock(true);
  private final AtomicLong tickets = new AtomicLong();
  private final Map<String, Long> newest = new ConcurrentHashMap<>();
  private final ScheduledExecutorService janitor;
  private Worker worker;
  private long nextId = 1;
  private volatile long lastUsed = System.currentTimeMillis();

  AnalysisService(RunnerConfig config) {
    this.config = config;
    this.janitor = Executors.newSingleThreadScheduledExecutor(task -> {
      Thread thread = new Thread(task, "analysis-idle");
      thread.setDaemon(true);
      return thread;
    });
    janitor.scheduleAtFixedRate(this::stopIfIdle, 1, 1, TimeUnit.MINUTES);
  }

  /** Starts the worker in the background, so it is warm by the time someone opens the editor. */
  void prestart() {
    Thread thread = new Thread(() -> {
      lock.lock();
      try {
        if (worker == null || !worker.alive()) {
          worker = Worker.start(config);
        }
      } catch (IOException | RuntimeException e) {
        System.err.println("Could not start the code analysis worker: " + e.getMessage());
      } finally {
        lock.unlock();
      }
    }, "analysis-prestart");
    thread.setDaemon(true);
    thread.start();
  }

  /** Sends a validated request to the worker and returns its response. */
  Map<String, Object> handle(Map<String, Object> request) {
    String op = String.valueOf(request.get("op"));
    long ticket = tickets.incrementAndGet();
    newest.put(op, ticket);
    boolean locked;
    try {
      locked = lock.tryLock(QUEUE_WAIT_MS, TimeUnit.MILLISECONDS);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      locked = false;
    }
    if (!locked) {
      return status("busy", "The code analysis is busy. Try again in a moment.");
    }
    try {
      if (REPLACEABLE.contains(op) && newest.getOrDefault(op, ticket).longValue() != ticket) {
        return status("superseded", "A newer request of the same kind replaced this one.");
      }
      lastUsed = System.currentTimeMillis();
      boolean fresh = worker == null || !worker.alive();
      if (fresh) {
        stop();
        worker = Worker.start(config);
      }
      long id = nextId++;
      Map<String, Object> forwarded = new LinkedHashMap<>(request);
      forwarded.put("id", id);
      String line = worker.exchange(Json.write(forwarded), id, worker.ready ? REQUEST_TIMEOUT_MS : START_TIMEOUT_MS);
      if (line == null) {
        stop();
        return status("timeout", "The code analysis took too long, so it was restarted.");
      }
      Map<String, Object> response = new LinkedHashMap<>(Json.asObject(Json.parse(line), "The analysis response"));
      response.remove("id");
      return response;
    } catch (IOException | RuntimeException e) {
      stop();
      return status("error", "The code analysis failed: " + e.getMessage());
    } finally {
      lastUsed = System.currentTimeMillis();
      lock.unlock();
    }
  }

  private void stopIfIdle() {
    if (System.currentTimeMillis() - lastUsed > IDLE_STOP_MS && lock.tryLock()) {
      try {
        stop();
      } finally {
        lock.unlock();
      }
    }
  }

  private void stop() {
    if (worker != null) {
      worker.kill();
      worker = null;
    }
  }

  @Override
  public void close() {
    janitor.shutdownNow();
    lock.lock();
    try {
      stop();
    } finally {
      lock.unlock();
    }
  }

  private static Map<String, Object> status(String status, String message) {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", status);
    response.put("error", message);
    return response;
  }

  /** The child JVM and the lines it has written so far. */
  private static final class Worker {
    private final Process process;
    private final BufferedWriter input;
    private final BlockingQueue<String> lines = new LinkedBlockingQueue<>();
    private volatile boolean ready;

    private Worker(Process process) {
      this.process = process;
      this.input = new BufferedWriter(new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8));
      Thread reader = new Thread(this::read, "analysis-reader");
      reader.setDaemon(true);
      reader.start();
    }

    static Worker start(RunnerConfig config) throws IOException {
      Path folder = config.workRoot().resolve("analysis");
      Files.createDirectories(folder.resolve("tmp"));
      permit(folder);
      permit(folder.resolve("tmp"));
      ProcessBuilder builder = new ProcessBuilder(ChildProcess.analysisCommand(config, folder));
      builder.directory(folder.toFile());
      ChildProcess.minimalEnvironment(builder.environment(), folder.resolve("tmp"));
      builder.redirectError(ProcessBuilder.Redirect.INHERIT);
      return new Worker(builder.start());
    }

    private static void permit(Path path) throws IOException {
      try {
        Files.setPosixFilePermissions(path, PosixFilePermissions.fromString("rwxrwxrwx"));
      } catch (UnsupportedOperationException e) {
        // Windows: the worker runs as the current user anyway.
      }
    }

    private void read() {
      try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
        String line;
        while ((line = reader.readLine()) != null) {
          if (line.startsWith("{\"status\":\"ready\"")) {
            ready = true;
          } else {
            lines.offer(line);
          }
        }
      } catch (IOException e) {
        // The worker died or was killed; the pending request times out below.
      }
      lines.offer(END);
    }

    /** Writes one request and waits for the response with the same id; null on timeout or exit. */
    String exchange(String request, long id, long timeoutMs) throws IOException {
      input.write(request);
      input.newLine();
      input.flush();
      long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(timeoutMs);
      while (true) {
        long remaining = deadline - System.nanoTime();
        if (remaining <= 0) {
          return null;
        }
        String line;
        try {
          line = lines.poll(remaining, TimeUnit.NANOSECONDS);
        } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
          return null;
        }
        if (line == null || line.equals(END)) {
          return null;
        }
        if (idOf(line) == id) {
          ready = true;
          return line;
        }
      }
    }

    private static long idOf(String line) {
      try {
        Object id = Json.asObject(Json.parse(line), "A response").get("id");
        return id instanceof Number number ? number.longValue() : -1;
      } catch (IllegalArgumentException e) {
        return -1;
      }
    }

    boolean alive() {
      return process.isAlive();
    }

    void kill() {
      process.descendants().forEach(ProcessHandle::destroyForcibly);
      process.destroyForcibly();
      try {
        process.waitFor(5, TimeUnit.SECONDS);
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
      }
    }
  }
}
