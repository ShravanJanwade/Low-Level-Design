package dev.blueprintlld.sandbox.analysis;

import java.util.LinkedHashMap;
import java.util.Map;

/** Replace {@code [start, end)} of one file's text with {@code text}. Offsets count UTF-16 units. */
record Edit(String path, int start, int end, String text) {
  Map<String, Object> json() {
    Map<String, Object> json = new LinkedHashMap<>();
    json.put("path", path);
    json.put("start", start);
    json.put("end", end);
    json.put("text", text);
    return json;
  }
}
