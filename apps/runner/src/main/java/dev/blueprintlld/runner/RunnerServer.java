package dev.blueprintlld.runner;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import dev.blueprintlld.sandbox.Json;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/**
 * HTTP entry point of the Blueprint LLD Java runner: /health, /run, /test, /submit, /format, /analysis
 * and /review.
 */
public final class RunnerServer {
  private final RunnerConfig config;
  private final JobRunner jobs;
  private final Semaphore permits;
  private final SourceFormatter formatter = new SourceFormatter();
  private final ReviewEndpoint reviews;
  /** Code intelligence for the editor (completion, hints, live errors); null when turned off. */
  private final AnalysisService analysis;
  /** In Docker the review runs in a container of its own with internet access, which never runs code. */
  private final boolean reviewOnly;

  RunnerServer(RunnerConfig config) {
    this(config, null, false);
  }

  /** {@code reviewer} is null when the optional AI review is off; {@code reviewOnly} serves only /health and /review. */
  RunnerServer(RunnerConfig config, Reviewer reviewer, boolean reviewOnly) {
    this.config = config;
    this.jobs = new JobRunner(config);
    this.permits = new Semaphore(config.maxConcurrent(), true);
    this.reviews = new ReviewEndpoint(reviewer);
    this.reviewOnly = reviewOnly;
    boolean analysisOff = "off".equalsIgnoreCase(System.getenv("RUNNER_ANALYSIS"));
    this.analysis = reviewOnly || analysisOff ? null : new AnalysisService(config);
  }

  /** Starts the service with settings from the environment. RUNNER_ROLE=review serves only the AI review. */
  public static void main(String[] args) throws IOException {
    boolean reviewOnly = "review".equalsIgnoreCase(System.getenv("RUNNER_ROLE"));
    new RunnerServer(RunnerConfig.fromEnvironment(), ReviewEndpoint.fromEnvironment(), reviewOnly).start();
  }

  /** Binds the port, starts serving and returns the running server. */
  HttpServer start() throws IOException {
    HttpServer server = HttpServer.create(new InetSocketAddress(config.host(), config.port()), 64);
    server.createContext("/", this::handle);
    server.setExecutor(Executors.newFixedThreadPool(8));
    server.start();
    Runtime.getRuntime().addShutdownHook(new Thread(() -> {
      server.stop(1);
      if (analysis != null) {
        analysis.close();
      }
    }));
    if (analysis != null) {
      analysis.prestart();
    }
    System.out.println("Blueprint LLD runner " + RunnerConfig.VERSION + " listening on http://"
        + config.host() + ":" + server.getAddress().getPort() + " (Java "
        + System.getProperty("java.version") + ", child processes run as "
        + (config.sandboxUser() == null ? "the service's own user" : config.sandboxUser()) + ")");
    System.out.println(reviews.enabled() ? "AI design review: on, with " + reviews.model() : "AI design review: off (set BLUEPRINT_AI_REVIEW=on to turn it on)");
    if (!reviewOnly) {
      System.out.println(analysis != null ? "Code intelligence: on (completion, hints and live errors for the editor)"
          : "Code intelligence: off (RUNNER_ANALYSIS=off)");
    }
    return server;
  }

  private void handle(HttpExchange exchange) throws IOException {
    long started = System.nanoTime();
    Http.Reply reply;
    try {
      reply = route(exchange);
    } catch (IOException | RuntimeException e) {
      reply = Http.Reply.json(500, Map.of("status", "internal-error", "error", "The runner failed: " + e));
    }
    try {
      Http.send(exchange, reply);
    } finally {
      exchange.close();
      log(exchange, reply, started);
    }
  }

  private Http.Reply route(HttpExchange exchange) throws IOException {
    String origin = exchange.getRequestHeaders().getFirst("Origin");
    if (origin != null) {
      if (!config.origins().allows(origin)) {
        return Http.Reply.json(403, Map.of("status", "rejected", "error", "Requests from " + origin
            + " are not allowed. Add the origin to RUNNER_ALLOWED_ORIGINS."));
      }
      Http.allowOrigin(exchange, origin);
    }
    if (exchange.getRequestMethod().equals("OPTIONS")) {
      return Http.Reply.empty(204);
    }
    String path = exchange.getRequestURI().getPath();
    if (reviewOnly && !path.equals("/health") && !path.equals("/review")) {
      return Http.Reply.json(404, Map.of("error", "This container only reviews code. Runs go to the sandboxed runner."));
    }
    return switch (path) {
      case "/health" -> only(exchange, "GET") ? Http.Reply.json(200, health()) : notAllowed(exchange, "GET");
      case "/run" -> execute(exchange, RunRequest.Mode.RUN);
      case "/test" -> execute(exchange, RunRequest.Mode.TEST);
      case "/submit" -> execute(exchange, RunRequest.Mode.SUBMIT);
      case "/format" -> only(exchange, "POST") ? format(exchange) : notAllowed(exchange, "POST");
      case "/analysis" -> only(exchange, "POST") ? analysis(exchange) : notAllowed(exchange, "POST");
      case "/review" -> switch (exchange.getRequestMethod()) {
        case "POST" -> review(exchange);
        case "GET" -> Http.Reply.json(200, reviewStatus());
        default -> notAllowed(exchange, "GET, POST");
      };
      default -> Http.Reply.json(404, Map.of("error", "Unknown endpoint " + path
          + ". Use /health, /run, /test, /submit, /format, /analysis or /review."));
    };
  }

  /** GET /review: whether reviews are on, and with which model. */
  private Map<String, Object> reviewStatus() {
    Map<String, Object> status = new LinkedHashMap<>();
    status.put("aiReview", reviews.enabled());
    status.put("model", reviews.model());
    return status;
  }

  private Http.Reply review(HttpExchange exchange) throws IOException {
    try {
      return reviews.handle(Http.readBody(exchange, ReviewRequest.MAX_BODY_BYTES));
    } catch (RequestException e) {
      return Http.Reply.json(e.status(), Map.of("status", "rejected", "error", e.getMessage()));
    }
  }

  private Http.Reply execute(HttpExchange exchange, RunRequest.Mode mode) throws IOException {
    if (!only(exchange, "POST")) {
      return notAllowed(exchange, "POST");
    }
    RunRequest request;
    try {
      request = RunRequest.parse(mode, Json.parse(Http.readBody(exchange, Limits.MAX_BODY_BYTES)));
    } catch (RequestException e) {
      return Http.Reply.json(e.status(), RunResponse.rejected(mode, e.getMessage()));
    } catch (IllegalArgumentException e) {
      return Http.Reply.json(400, RunResponse.rejected(mode, "The request body is not valid JSON: "
          + e.getMessage()));
    }
    if (!acquire()) {
      return Http.Reply.json(503, RunResponse.rejected(mode,
          "The runner is busy with other runs. Try again in a moment."));
    }
    try {
      return Http.Reply.json(200, jobs.execute(request));
    } finally {
      permits.release();
    }
  }

  private Http.Reply analysis(HttpExchange exchange) throws IOException {
    if (analysis == null) {
      return Http.Reply.json(404, Map.of("status", "rejected", "error", "Code intelligence is off on this runner."));
    }
    Map<String, Object> request;
    try {
      request = AnalysisRequest.parse(Json.parse(Http.readBody(exchange, Limits.MAX_BODY_BYTES)));
    } catch (RequestException e) {
      return Http.Reply.json(e.status(), Map.of("status", "rejected", "error", e.getMessage()));
    } catch (IllegalArgumentException e) {
      return Http.Reply.json(400, Map.of("status", "rejected", "error", "The request body is not valid JSON: "
          + e.getMessage()));
    }
    return Http.Reply.json(200, analysis.handle(request));
  }

  private Http.Reply format(HttpExchange exchange) throws IOException {
    try {
      Map<String, Object> body =
          Json.asObject(Json.parse(Http.readBody(exchange, Limits.MAX_FORMAT_BODY_BYTES)), "The request body");
      String source = Json.optString(body, "source");
      if (source == null) {
        return Http.Reply.json(400, Map.of("error", "Send {\"source\": \"...\"}."));
      }
      if (source.getBytes(StandardCharsets.UTF_8).length > Limits.MAX_FILE_BYTES) {
        return Http.Reply.json(413, Map.of("error", "The source is larger than "
            + Limits.MAX_FILE_BYTES / 1024 + " KB."));
      }
      return Http.Reply.json(200, formatter.format(source));
    } catch (RequestException e) {
      return Http.Reply.json(e.status(), Map.of("error", e.getMessage()));
    } catch (IllegalArgumentException e) {
      return Http.Reply.json(400, Map.of("error", "The request body is not valid JSON: " + e.getMessage()));
    }
  }

  private Map<String, Object> health() {
    Map<String, Object> health = new LinkedHashMap<>();
    health.put("ok", true);
    health.put("version", RunnerConfig.VERSION);
    health.put("javaVersion", System.getProperty("java.version"));
    health.put("releases", List.of(17, 21));
    health.put("limits", RunResponse.limits(config.timeoutMs()));
    health.put("sandboxUser", config.sandboxUser());
    health.put("analysis", analysis != null);
    return health;
  }

  private boolean acquire() {
    try {
      return permits.tryAcquire(Limits.QUEUE_WAIT_SECONDS, TimeUnit.SECONDS);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return false;
    }
  }

  private static boolean only(HttpExchange exchange, String method) {
    return exchange.getRequestMethod().equals(method);
  }

  private static Http.Reply notAllowed(HttpExchange exchange, String allowed) {
    exchange.getResponseHeaders().set("Allow", allowed + ", OPTIONS");
    return Http.Reply.json(405, Map.of("error", "Use " + allowed + " for this endpoint."));
  }

  private static void log(HttpExchange exchange, Http.Reply reply, long started) {
    Object status = reply.body() instanceof Map<?, ?> body ? body.get("status") : null;
    long elapsedMs = (System.nanoTime() - started) / 1_000_000;
    // The editor asks for completions as you type; log only the slow or failed ones.
    if (exchange.getRequestURI().getPath().equals("/analysis") && reply.status() == 200 && elapsedMs < 1_000
        && ("ok".equals(status) || "superseded".equals(status))) {
      return;
    }
    System.out.println(Instant.now() + " " + exchange.getRequestMethod() + " "
        + exchange.getRequestURI().getPath() + " -> " + reply.status()
        + (status instanceof String text ? " " + text : "")
        + " (" + elapsedMs + " ms)");
  }
}
