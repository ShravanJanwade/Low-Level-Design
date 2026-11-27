package dev.blueprintlld.runner;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import dev.blueprintlld.sandbox.Json;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/** Small helpers over the JDK HTTP server: bounded body reads, JSON replies and CORS headers. */
final class Http {
  private Http() {}

  /** A status code and a JSON body (null for an empty body). */
  record Reply(int status, Object body) {
    static Reply json(int status, Object body) {
      return new Reply(status, body);
    }

    static Reply empty(int status) {
      return new Reply(status, null);
    }
  }

  /** Reads the request body as UTF-8, refusing bodies over {@code limit} bytes with 413. */
  static String readBody(HttpExchange exchange, int limit) throws IOException, RequestException {
    ByteArrayOutputStream body = new ByteArrayOutputStream();
    byte[] buffer = new byte[16 * 1024];
    try (InputStream input = exchange.getRequestBody()) {
      int read;
      while ((read = input.read(buffer)) != -1) {
        if (body.size() + read > limit) {
          throw new RequestException(413, "The request body is larger than " + limit / 1024 + " KB.");
        }
        body.write(buffer, 0, read);
      }
    }
    return body.toString(StandardCharsets.UTF_8);
  }

  /** Adds CORS headers that allow {@code origin}. */
  static void allowOrigin(HttpExchange exchange, String origin) {
    boolean privateNetwork =
        "true".equalsIgnoreCase(exchange.getRequestHeaders().getFirst("Access-Control-Request-Private-Network"));
    Headers headers = exchange.getResponseHeaders();
    corsHeaders(origin, privateNetwork).forEach(headers::set);
  }

  /**
   * The CORS headers for an allowed origin. When a website reaches a runner on the learner's own
   * computer, Chrome's private network preflight asks for an explicit opt-in, which is given only to
   * origins the runner already accepts.
   */
  static Map<String, String> corsHeaders(String origin, boolean privateNetworkRequested) {
    Map<String, String> headers = new LinkedHashMap<>();
    headers.put("Access-Control-Allow-Origin", origin);
    headers.put("Vary", "Origin");
    headers.put("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.put("Access-Control-Allow-Headers", "Content-Type");
    headers.put("Access-Control-Max-Age", "600");
    if (privateNetworkRequested) {
      headers.put("Access-Control-Allow-Private-Network", "true");
    }
    return headers;
  }

  /** Sends the reply and closes the exchange's body. */
  static void send(HttpExchange exchange, Reply reply) throws IOException {
    Headers headers = exchange.getResponseHeaders();
    headers.set("Cache-Control", "no-store");
    if (reply.body() == null) {
      exchange.sendResponseHeaders(reply.status(), -1);
      return;
    }
    byte[] bytes = Json.write(reply.body()).getBytes(StandardCharsets.UTF_8);
    headers.set("Content-Type", "application/json; charset=utf-8");
    exchange.sendResponseHeaders(reply.status(), bytes.length);
    try (OutputStream output = exchange.getResponseBody()) {
      output.write(bytes);
    }
  }
}
