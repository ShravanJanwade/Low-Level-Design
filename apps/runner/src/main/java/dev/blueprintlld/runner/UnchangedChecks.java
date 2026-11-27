package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Hashes;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Design checks for Open/Closed exercises: listed files must be byte-for-byte what they were. */
final class UnchangedChecks {
  private UnchangedChecks() {}

  /** One design-check result per {@code unchanged} entry of the request. */
  static List<Map<String, Object>> evaluate(RunRequest request) {
    List<Map<String, Object>> results = new ArrayList<>();
    for (RunRequest.UnchangedFile expected : request.unchanged()) {
      results.add(check(expected, submittedSource(request, expected.path())));
    }
    return results;
  }

  private static String submittedSource(RunRequest request, String path) {
    return request.files().stream()
        .filter(file -> file.path().equals(path))
        .map(RunRequest.SourceFile::source)
        .findFirst()
        .orElse(null);
  }

  private static Map<String, Object> check(RunRequest.UnchangedFile expected, String source) {
    String fileName = expected.path().substring(expected.path().lastIndexOf('/') + 1);
    String message = null;
    if (source == null) {
      message = fileName + " is missing. This exercise asks you to keep it exactly as it was.";
    } else if (!Hashes.sha256(source).equals(expected.sha256())) {
      message = fileName + " was edited. This exercise asks you to keep " + fileName
          + " exactly as it was: undo your edits there and make your change in other classes, such as a new one.";
    }
    Map<String, Object> entry = new LinkedHashMap<>();
    entry.put("id", "unchanged:" + expected.path());
    entry.put("className", null);
    entry.put("classDisplayName", "Design checks");
    entry.put("methodName", null);
    entry.put("displayName", fileName + " stays exactly as it was");
    entry.put("role", "design");
    entry.put("status", message == null ? "passed" : "failed");
    entry.put("message", message);
    entry.put("exceptionClass", null);
    entry.put("location", null);
    entry.put("stackTrace", null);
    entry.put("durationMs", 0);
    entry.put("runs", 1);
    entry.put("passedRuns", message == null ? 1 : 0);
    return entry;
  }
}
