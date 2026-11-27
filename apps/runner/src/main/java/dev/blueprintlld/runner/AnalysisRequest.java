package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Validates a {@code /analysis} request and rebuilds it with only the fields the analysis worker
 * reads, so nothing unexpected reaches the child process.
 */
final class AnalysisRequest {
  static final Set<String> OPS = Set.of(
      "complete", "doc", "signature", "hover", "diagnostics", "definition", "references", "renameTarget", "rename",
      "actions", "symbols");
  private static final Set<String> NEEDS_POSITION = Set.of(
      "complete", "signature", "hover", "definition", "references", "renameTarget", "rename", "actions");
  private static final Pattern PATH = Pattern.compile("^[A-Za-z0-9_$]+(/[A-Za-z0-9_$]+)*\\.java$");
  private static final Pattern NAME = Pattern.compile("^[\\p{L}_$][\\p{L}\\p{N}_$]{0,199}$");
  private static final Pattern KEY = Pattern.compile("^[\\w$.#<>(),\\[\\]]{1,1000}$");
  private static final Pattern KIND = Pattern.compile("^[a-zA-Z.]{0,64}$");

  private AnalysisRequest() {}

  /** The checked request, ready to forward, or a {@link RequestException} saying what's wrong. */
  static Map<String, Object> parse(Object body) throws RequestException {
    Map<String, Object> json = object(body, "The request body");
    String op = string(json, "op");
    if (op == null || !OPS.contains(op)) {
      throw new RequestException(400, "\"op\" must be one of " + String.join(", ", OPS.stream().sorted().toList()) + ".");
    }
    Map<String, Object> request = new LinkedHashMap<>();
    request.put("op", op);
    request.put("release", release(json.get("release")));
    if (op.equals("doc")) {
      String key = string(json, "key");
      if (key == null || !KEY.matcher(key).matches()) {
        throw new RequestException(400, "\"key\" must name a JDK or library element, as a completion item gave it.");
      }
      request.put("key", key);
      return request;
    }
    List<Map<String, Object>> files = files(json.get("files"));
    request.put("files", files);
    String path = string(json, "path");
    String source = null;
    for (Map<String, Object> file : files) {
      if (file.get("path").equals(path)) {
        source = (String) file.get("source");
      }
    }
    if (!op.equals("diagnostics")) {
      if (source == null) {
        throw new RequestException(400, "\"path\" must be one of the files in the request.");
      }
      request.put("path", path);
    }
    if (NEEDS_POSITION.contains(op)) {
      int offset = offset(json.get("offset"), source, "offset");
      request.put("offset", offset);
      if (op.equals("actions")) {
        request.put("end", json.get("end") == null ? offset : offset(json.get("end"), source, "end"));
        String only = string(json, "only");
        if (only != null) {
          if (!KIND.matcher(only).matches()) {
            throw new RequestException(400, "\"only\" must be a code action kind such as quickfix or source.");
          }
          request.put("only", only);
        }
      }
    }
    if (op.equals("rename")) {
      String newName = string(json, "newName");
      if (newName == null || !NAME.matcher(newName).matches()) {
        throw new RequestException(400, "\"newName\" must be a Java name of up to 200 characters.");
      }
      request.put("newName", newName);
    }
    return request;
  }

  private static List<Map<String, Object>> files(Object value) throws RequestException {
    List<Object> items = array(value, "\"files\"");
    if (items.isEmpty()) {
      throw new RequestException(400, "\"files\" must contain at least one file.");
    }
    if (items.size() > Limits.MAX_FILES) {
      throw new RequestException(413, "Too many files: " + items.size() + " (the limit is " + Limits.MAX_FILES + ").");
    }
    List<Map<String, Object>> files = new ArrayList<>();
    Set<String> paths = new HashSet<>();
    long total = 0;
    for (Object item : items) {
      Map<String, Object> json = object(item, "Each file");
      String path = string(json, "path");
      if (path == null || !PATH.matcher(path).matches()) {
        throw new RequestException(400, "Invalid file path \"" + path + "\". Use a relative path such as shop/Cart.java.");
      }
      if (!paths.add(path)) {
        throw new RequestException(400, "The path " + path + " appears twice.");
      }
      String source = string(json, "source");
      if (source == null) {
        throw new RequestException(400, "The file " + path + " has no \"source\".");
      }
      int bytes = source.getBytes(StandardCharsets.UTF_8).length;
      if (bytes > Limits.MAX_FILE_BYTES) {
        throw new RequestException(413, "The file " + path + " is larger than " + Limits.MAX_FILE_BYTES / 1024 + " KB.");
      }
      total += bytes;
      String role = string(json, "role");
      if (role != null && !role.equals("main") && !role.equals("test")) {
        throw new RequestException(400, "Unknown file role \"" + role + "\". Use main or test.");
      }
      Map<String, Object> file = new LinkedHashMap<>();
      file.put("path", path);
      file.put("source", source);
      file.put("role", role == null ? "main" : role);
      file.put("readOnly", Boolean.TRUE.equals(json.get("readOnly")));
      files.add(file);
    }
    if (total > Limits.MAX_TOTAL_SOURCE_BYTES) {
      throw new RequestException(413, "The files add up to " + total / 1024 + " KB of source; the limit is "
          + Limits.MAX_TOTAL_SOURCE_BYTES / 1024 + " KB.");
    }
    return files;
  }

  private static int offset(Object value, String source, String name) throws RequestException {
    if (value instanceof Number number && number.doubleValue() == number.intValue() && number.intValue() >= 0
        && number.intValue() <= source.length()) {
      return number.intValue();
    }
    throw new RequestException(400, "\"" + name + "\" must be a position in the file, from 0 to " + source.length() + ".");
  }

  private static int release(Object value) throws RequestException {
    if (value == null) {
      return 17;
    }
    if (value instanceof Number number && (number.intValue() == 17 || number.intValue() == 21)
        && number.doubleValue() == number.intValue()) {
      return number.intValue();
    }
    throw new RequestException(400, "\"release\" must be 17 or 21.");
  }

  private static Map<String, Object> object(Object value, String what) throws RequestException {
    try {
      return Json.asObject(value, what);
    } catch (Json.JsonException e) {
      throw new RequestException(400, e.getMessage() + ".");
    }
  }

  private static List<Object> array(Object value, String what) throws RequestException {
    try {
      return Json.asArray(value, what);
    } catch (Json.JsonException e) {
      throw new RequestException(400, e.getMessage() + ".");
    }
  }

  private static String string(Map<String, Object> json, String key) throws RequestException {
    try {
      return Json.optString(json, key);
    } catch (Json.JsonException e) {
      throw new RequestException(400, e.getMessage() + ".");
    }
  }
}
