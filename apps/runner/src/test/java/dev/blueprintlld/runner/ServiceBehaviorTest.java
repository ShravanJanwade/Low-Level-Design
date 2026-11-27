package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.blueprintlld.sandbox.Hashes;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Origins, unchanged-file checks and formatting")
class ServiceBehaviorTest {

  @Test
  @DisplayName("allows any localhost port by default and nothing else")
  void localhostByDefault() {
    AllowedOrigins origins = AllowedOrigins.parse(null);
    assertTrue(origins.allows("http://localhost:5173"));
    assertTrue(origins.allows("http://127.0.0.1:4173"));
    assertFalse(origins.allows("http://localhost.evil.example"));
    assertFalse(origins.allows("https://example.com"));
  }

  @Test
  @DisplayName("allows exactly the configured origins, or any with *")
  void configuredOrigins() {
    AllowedOrigins listed = AllowedOrigins.parse("https://lld.example.com, http://localhost:5173/");
    assertTrue(listed.allows("https://lld.example.com"));
    assertTrue(listed.allows("http://localhost:5173"));
    assertFalse(listed.allows("http://localhost:3000"));
    assertTrue(AllowedOrigins.parse("*").allows("https://anything.example"));
  }

  @Test
  @DisplayName("allows a site's preview deployments through a wildcard, but never another domain")
  void wildcardOrigins() {
    AllowedOrigins origins = AllowedOrigins.parse("https://blueprint-lld.vercel.app,https://blueprint-lld-*.vercel.app");
    assertTrue(origins.allows("https://blueprint-lld.vercel.app"));
    assertTrue(origins.allows("https://blueprint-lld-git-main-team.vercel.app"));
    assertTrue(origins.allows("https://Blueprint-LLD-abc123.vercel.app"));
    assertFalse(origins.allows("https://blueprint-lld-x.evil.example/.vercel.app"));
    assertFalse(origins.allows("https://blueprint-lld-a.b.vercel.app"));
    assertFalse(origins.allows("https://someone-else.vercel.app"));
    assertFalse(origins.allows("http://blueprint-lld-preview.vercel.app"));
  }

  @Test
  @DisplayName("opts in to Chrome's private network preflight only when asked")
  void privateNetworkPreflight() {
    Map<String, String> asked = Http.corsHeaders("https://blueprint-lld.vercel.app", true);
    assertEquals("https://blueprint-lld.vercel.app", asked.get("Access-Control-Allow-Origin"));
    assertEquals("true", asked.get("Access-Control-Allow-Private-Network"));
    assertFalse(Http.corsHeaders("http://localhost:5173", false).containsKey("Access-Control-Allow-Private-Network"));
  }

  private static RunRequest requestWith(String source, String sha256) {
    return new RunRequest(
        RunRequest.Mode.TEST,
        List.of(new RunRequest.SourceFile("shop/Checkout.java", source, RunRequest.Role.MAIN)),
        null,
        17,
        List.of(new RunRequest.UnchangedFile("shop/Checkout.java", sha256)),
        null);
  }

  @Test
  @DisplayName("passes the unchanged check when only line endings differ")
  void unchangedIgnoresLineEndings() {
    String original = "class Checkout {\n}\n";
    Map<String, Object> result =
        UnchangedChecks.evaluate(requestWith("class Checkout {\r\n}\r\n", Hashes.sha256(original))).get(0);
    assertEquals("passed", result.get("status"));
    assertEquals("Checkout.java stays exactly as it was", result.get("displayName"));
    assertNull(result.get("message"));
  }

  @Test
  @DisplayName("fails the unchanged check when the file was edited")
  void unchangedDetectsEdits() {
    Map<String, Object> result = UnchangedChecks.evaluate(
        requestWith("class Checkout { int x; }\n", Hashes.sha256("class Checkout {}\n"))).get(0);
    assertEquals("failed", result.get("status"));
    assertEquals("design", result.get("role"));
    assertTrue(String.valueOf(result.get("message")).startsWith("Checkout.java was edited."));
  }

  @Test
  @DisplayName("formats source with google-java-format in AOSP style, matching the lessons")
  void formats() {
    Map<String, Object> result = new SourceFormatter().format("class A{int x;}");
    assertEquals("class A {\n    int x;\n}\n", result.get("formatted"));
    assertNull(result.get("error"));
  }

  @Test
  @DisplayName("reports a formatter parse error with its line and column")
  void formatError() {
    Map<String, Object> result = new SourceFormatter().format("class A {\n  void f( {\n  }\n}\n");
    assertNull(result.get("formatted"));
    @SuppressWarnings("unchecked")
    Map<String, Object> error = (Map<String, Object>) result.get("error");
    assertEquals(2, error.get("line"));
    assertEquals(11, error.get("column"));
  }
}
