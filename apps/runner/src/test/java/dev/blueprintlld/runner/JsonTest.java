package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import dev.blueprintlld.sandbox.Json;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Json")
class JsonTest {

  @Test
  @DisplayName("round-trips nested objects, arrays, strings, numbers, booleans and null")
  void roundTrip() {
    Map<String, Object> value = new LinkedHashMap<>();
    value.put("text", "quote \" backslash \\ newline \n tab \t unicode é \u0001");
    value.put("count", 42L);
    value.put("ratio", 0.5);
    value.put("flags", List.of(true, false));
    value.put("nothing", null);
    value.put("nested", Map.of("list", List.of(1L, 2L, 3L)));

    Object parsed = Json.parse(Json.write(value));

    assertEquals(value, parsed);
    assertEquals(value, Json.parse(Json.writePretty(value)));
  }

  @Test
  @DisplayName("parses whole numbers as Long and decimals as Double")
  void numbers() {
    assertEquals(List.of(7L, -3L, 2.5, 1.0e3), Json.parse("[7, -3, 2.5, 1e3]"));
  }

  @Test
  @DisplayName("decodes \\u escapes")
  void unicodeEscapes() {
    assertEquals("Aé", Json.parse("\"\\u0041\\u00e9\""));
  }

  @Test
  @DisplayName("rejects malformed JSON with the character position")
  void malformed() {
    Json.JsonException error =
        assertThrows(Json.JsonException.class, () -> Json.parse("{\"a\": 1,}"));
    assertEquals("Expected a string key at character 9", error.getMessage());
  }

  @Test
  @DisplayName("rejects trailing text after the value")
  void trailingText() {
    assertThrows(Json.JsonException.class, () -> Json.parse("{} extra"));
  }

  @Test
  @DisplayName("rejects documents nested more than 64 levels deep")
  void depthLimit() {
    char[] open = new char[100];
    char[] close = new char[100];
    Arrays.fill(open, '[');
    Arrays.fill(close, ']');
    String deep = new String(open) + new String(close);
    assertThrows(Json.JsonException.class, () -> Json.parse(deep));
  }

  @Test
  @DisplayName("reads an absent or null optional string as null")
  void optionalString() {
    Map<String, Object> object = Json.asObject(Json.parse("{\"a\": null}"), "object");
    assertNull(Json.optString(object, "a"));
    assertNull(Json.optString(object, "missing"));
  }
}
