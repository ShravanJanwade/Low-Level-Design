package dev.blueprintlld.sandbox.analysis;

import dev.blueprintlld.sandbox.Json;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Dispatches one analysis request (already validated by the service) to the right handler. Every
 * response is a fresh map with a {@code status}; failures come back as {@code status: "error"}.
 */
public final class Analysis implements AutoCloseable {
  private final Env env;

  /** {@code classpath} is what learner code compiles against (JUnit), as in a run. */
  public Analysis(String classpath) {
    this.env = new Env(classpath);
  }

  /** Builds the type index and loads javac's classes, so the first real request is quick. */
  public void warmUp() {
    env.index(17);
    List<SourceFile> files = List.of(new SourceFile("warm/Warm.java",
        "package warm;\n\nimport java.util.*;\n\nclass Warm {\n    void run(List<String> names) {\n        names.\n    }\n}\n",
        "main", false));
    Completion.complete(env, files, 17, "warm/Warm.java", 98);
    Diagnostics.check(env, files, 17);
  }

  /** Handles one request; never throws for bad input. */
  public Map<String, Object> handle(Map<String, Object> request) {
    Map<String, Object> response;
    try {
      String op = Json.optString(request, "op");
      int release = number(request, "release", 17);
      List<SourceFile> files = files(request);
      String path = Json.optString(request, "path");
      int offset = number(request, "offset", 0);
      response = switch (op == null ? "" : op) {
        case "complete" -> Completion.complete(env, files, release, path, offset);
        case "doc" -> Hover.doc(env, release, Json.optString(request, "key"));
        case "signature" -> SignatureHelp.help(env, files, release, path, offset);
        case "hover" -> Hover.hover(env, files, release, path, offset);
        case "diagnostics" -> Diagnostics.check(env, files, release);
        case "definition" -> Navigation.definition(env, files, release, path, offset);
        case "references" -> Navigation.references(env, files, release, path, offset);
        case "renameTarget" -> Navigation.renameTarget(env, files, release, path, offset);
        case "rename" -> Navigation.rename(env, files, release, path, offset, Json.optString(request, "newName"));
        case "actions" -> Actions.actions(env, files, release, path, offset, number(request, "end", offset),
            Json.optString(request, "only"));
        case "symbols" -> Outline.symbols(env, files, release, path);
        default -> error("Unknown analysis op \"" + op + "\".");
      };
    } catch (RuntimeException | StackOverflowError e) {
      response = error("The analysis failed: " + e);
    }
    Map<String, Object> result = new LinkedHashMap<>();
    if (request.containsKey("id")) {
      result.put("id", request.get("id"));
    }
    result.putAll(response);
    return result;
  }

  private static List<SourceFile> files(Map<String, Object> request) {
    List<SourceFile> files = new ArrayList<>();
    Object value = request.get("files");
    if (value == null) {
      return files;
    }
    for (Object item : Json.asArray(value, "files")) {
      Map<String, Object> file = Json.asObject(item, "Each file");
      files.add(new SourceFile(Json.optString(file, "path"), Json.optString(file, "source"),
          Json.optString(file, "role") == null ? "main" : Json.optString(file, "role"),
          Boolean.TRUE.equals(file.get("readOnly"))));
    }
    return files;
  }

  private static int number(Map<String, Object> request, String key, int fallback) {
    return request.get(key) instanceof Number number ? number.intValue() : fallback;
  }

  private static Map<String, Object> error(String message) {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "error");
    response.put("error", message);
    return response;
  }

  @Override
  public void close() {
    env.close();
  }
}
