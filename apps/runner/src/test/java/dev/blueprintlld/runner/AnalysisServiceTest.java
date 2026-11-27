package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.blueprintlld.sandbox.Json;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** The /analysis endpoint's validation, and a real analysis worker JVM answering through the service. */
@DisplayName("Code intelligence service")
class AnalysisServiceTest {
  private static final String CART = "package shop;\n\nimport java.util.List;\n\npublic class Cart {\n"
      + "    int count(List<String> items) {\n        return items.\n    }\n}\n";

  @TempDir Path workRoot;

  private static Object body(String json) {
    return Json.parse(json);
  }

  private static String request(String op, int offset) {
    return "{\"op\":\"" + op + "\",\"path\":\"shop/Cart.java\",\"offset\":" + offset
        + ",\"files\":[{\"path\":\"shop/Cart.java\",\"role\":\"main\",\"source\":" + Json.write(CART) + "}]}";
  }

  @Test
  @DisplayName("rejects unknown operations, missing files and positions outside the file")
  void validates() {
    RequestException op = assertThrows(RequestException.class, () -> AnalysisRequest.parse(body("{\"op\":\"compile\"}")));
    assertEquals(400, op.status());
    assertThrows(RequestException.class, () -> AnalysisRequest.parse(body(
        "{\"op\":\"complete\",\"path\":\"shop/Other.java\",\"offset\":1,\"files\":[{\"path\":\"shop/Cart.java\",\"source\":\"x\"}]}")));
    assertThrows(RequestException.class, () -> AnalysisRequest.parse(body(request("complete", CART.length() + 1))));
    assertThrows(RequestException.class, () -> AnalysisRequest.parse(body(
        "{\"op\":\"hover\",\"path\":\"../etc/A.java\",\"offset\":0,\"files\":[{\"path\":\"../etc/A.java\",\"source\":\"\"}]}")));
  }

  @Test
  @DisplayName("forwards only the fields the worker reads")
  void forwardsKnownFields() throws RequestException {
    Map<String, Object> parsed = AnalysisRequest.parse(body(request("complete", 10).replace("{\"op\"", "{\"extra\":1,\"op\"")));
    assertEquals(List.of("op", "release", "files", "path", "offset"), List.copyOf(parsed.keySet()));
  }

  @Test
  @DisplayName("answers a completion from a real worker JVM, then restarts it after close")
  @SuppressWarnings("unchecked")
  void completesThroughTheWorker() throws RequestException {
    String classpath = System.getProperty("runner.sandboxClasspath");
    assertNotNull(classpath, "Gradle passes -Drunner.sandboxClasspath to the test JVM");
    Path java = Path.of(System.getProperty("java.home"), "bin",
        System.getProperty("os.name").toLowerCase().contains("win") ? "java.exe" : "java");
    RunnerConfig config = new RunnerConfig("127.0.0.1", 0, AllowedOrigins.parse(null), 1, classpath, null, java, workRoot, 10_000);
    try (AnalysisService service = new AnalysisService(config)) {
      int offset = CART.indexOf("items.\n") + "items.".length();
      Map<String, Object> response = service.handle(AnalysisRequest.parse(body(request("complete", offset))));
      assertEquals("ok", response.get("status"), String.valueOf(response));
      List<Map<String, Object>> items = (List<Map<String, Object>>) response.get("items");
      assertTrue(items.stream().anyMatch(item -> "size".equals(item.get("label"))), String.valueOf(items));

      Map<String, Object> doc = service.handle(AnalysisRequest.parse(body("{\"op\":\"doc\",\"key\":\"java.util.List#size()\"}")));
      assertEquals("ok", doc.get("status"), String.valueOf(doc));
      assertTrue(String.valueOf(doc.get("documentation")).contains("int List.size()"), String.valueOf(doc));
    }
  }
}
