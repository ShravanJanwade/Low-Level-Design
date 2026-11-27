package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.blueprintlld.sandbox.Json;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

@DisplayName("RunRequest validation")
class RunRequestTest {

  private static Map<String, Object> file(String path, String source, String role) {
    Map<String, Object> file = new LinkedHashMap<>();
    file.put("path", path);
    file.put("source", source);
    file.put("role", role);
    return file;
  }

  private static Map<String, Object> body(List<Map<String, Object>> files) {
    Map<String, Object> body = new LinkedHashMap<>();
    body.put("files", files);
    return body;
  }

  private static RequestException rejected(RunRequest.Mode mode, Object body) {
    return assertThrows(RequestException.class, () -> RunRequest.parse(mode, body));
  }

  @Test
  @DisplayName("accepts a valid request and defaults the release to 17")
  void valid() throws RequestException {
    RunRequest request = RunRequest.parse(RunRequest.Mode.TEST,
        body(List.of(file("shop/Cart.java", "class Cart {}", "main"))));
    assertEquals(17, request.release());
    assertEquals(1, request.files().size());
  }

  @ParameterizedTest(name = "rejects the path {0}")
  @ValueSource(strings = {"../Main.java", "/abs/Main.java", "a\\\\b/Main.java", "Main.txt",
      "a//Main.java", "a/./Main.java", ""})
  @DisplayName("rejects unsafe or malformed paths with 400")
  void badPaths(String path) {
    RequestException error = rejected(RunRequest.Mode.TEST, body(List.of(file(path, "", "main"))));
    assertEquals(400, error.status());
  }

  @Test
  @DisplayName("rejects an unknown role with 400")
  void badRole() {
    assertEquals(400, rejected(RunRequest.Mode.TEST,
        body(List.of(file("a/A.java", "", "secret")))).status());
  }

  @Test
  @DisplayName("rejects the same path twice")
  void duplicatePath() {
    assertEquals(400, rejected(RunRequest.Mode.TEST, body(List.of(
        file("a/A.java", "", "main"), file("a/A.java", "", "test")))).status());
  }

  @Test
  @DisplayName("rejects more than 100 files with 413")
  void tooManyFiles() {
    List<Map<String, Object>> files = new ArrayList<>();
    for (int i = 0; i <= Limits.MAX_FILES; i++) {
      files.add(file("p/C" + i + ".java", "class C" + i + " {}", "main"));
    }
    assertEquals(413, rejected(RunRequest.Mode.RUN, body(files)).status());
  }

  @Test
  @DisplayName("rejects a file over 256 KB with 413")
  void fileTooLarge() {
    String big = "x".repeat(Limits.MAX_FILE_BYTES + 1);
    assertEquals(413, rejected(RunRequest.Mode.RUN, body(List.of(file("a/A.java", big, "main")))).status());
  }

  @Test
  @DisplayName("rejects more than 1 MB of source in total with 413")
  void totalTooLarge() {
    String chunk = "y".repeat(Limits.MAX_FILE_BYTES - 10);
    List<Map<String, Object>> files = new ArrayList<>();
    for (int i = 0; i < 5; i++) {
      files.add(file("p/C" + i + ".java", chunk, "main"));
    }
    assertEquals(413, rejected(RunRequest.Mode.RUN, body(files)).status());
  }

  @Test
  @DisplayName("accepts release 21 and rejects other releases")
  void releases() throws RequestException {
    Map<String, Object> body = body(List.of(file("a/A.java", "class A {}", "main")));
    body.put("release", 21L);
    assertEquals(21, RunRequest.parse(RunRequest.Mode.RUN, body).release());
    body.put("release", 11L);
    assertEquals(400, rejected(RunRequest.Mode.RUN, body).status());
  }

  @Test
  @DisplayName("limits repeat runs to 1..100")
  void repeatBounds() {
    Map<String, Object> body = body(List.of(file("a/A.java", "class A {}", "main")));
    body.put("repeat", Map.of("tag", "concurrency", "runs", 101L));
    assertEquals(400, rejected(RunRequest.Mode.TEST, body).status());
  }

  @Test
  @DisplayName("compiles only the roles each mode uses")
  void rolesPerMode() throws RequestException {
    Map<String, Object> body = body(List.of(
        file("a/A.java", "class A {}", "main"),
        file("a/ATest.java", "class ATest {}", "test"),
        file("a/AHiddenTest.java", "class AHiddenTest {}", "hidden"),
        file("a/ADesignTest.java", "class ADesignTest {}", "design")));
    assertEquals(1, RunRequest.parse(RunRequest.Mode.RUN, body).compiledFiles().size());
    assertEquals(3, RunRequest.parse(RunRequest.Mode.TEST, body).compiledFiles().size());
    assertEquals(4, RunRequest.parse(RunRequest.Mode.SUBMIT, body).compiledFiles().size());
  }

  @Test
  @DisplayName("refuses a run with no main files")
  void nothingToRun() {
    RequestException error = rejected(RunRequest.Mode.RUN,
        body(List.of(file("a/ATest.java", "class ATest {}", "test"))));
    assertTrue(error.getMessage().contains("role \"main\""));
  }

  @Test
  @DisplayName("refuses a body that is not an object")
  void notAnObject() {
    assertEquals(400, rejected(RunRequest.Mode.RUN, Json.parse("[1, 2]")).status());
  }
}
