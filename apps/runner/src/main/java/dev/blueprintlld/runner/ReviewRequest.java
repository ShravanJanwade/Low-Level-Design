package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * A request for the optional AI design review (spec section 9): the exercise, the shared rubric with
 * the learner's own marks, and their files. The limits are tighter than a run's, because every
 * review spends the runner owner's API credit.
 *
 * @param title the exercise or problem part, for the reviewer's context
 * @param brief what the exercise asks, in markdown
 * @param rubric the rubric areas, each already marked by the learner
 * @param files the learner's Java files
 */
record ReviewRequest(String title, String brief, List<RubricItem> rubric, List<SourceFile> files) {

  /** One rubric item: its area id and name, what it asks, and the learner's mark. */
  record RubricItem(String area, String name, String item, String mark) {}

  /** One of the learner's files. */
  record SourceFile(String path, String source) {}

  static final int MAX_FILES = 40;
  static final int MAX_SOURCE_BYTES = 200 * 1024;
  static final int MAX_BRIEF_CHARS = 8_000;
  static final int MAX_RUBRIC_ITEMS = 12;
  static final int MAX_BODY_BYTES = 1024 * 1024;

  private static final Pattern PATH = Pattern.compile("^[A-Za-z0-9_$]+(/[A-Za-z0-9_$]+)*\\.java$");
  private static final Pattern AREA = Pattern.compile("^[A-Za-z]{1,32}$");
  private static final Set<String> MARKS = Set.of("met", "partly", "missed");

  /** Parses and checks a request body, refusing anything the review should not send. */
  static ReviewRequest parse(Object body) throws RequestException {
    Map<String, Object> json = object(body, "The request body");
    String title = text(json, "title", 200);
    String brief = json.get("brief") == null ? "" : text(json, "brief", MAX_BRIEF_CHARS);
    return new ReviewRequest(title, brief, rubric(json.get("rubric")), files(json.get("files")));
  }

  private static List<RubricItem> rubric(Object value) throws RequestException {
    List<Object> items = array(value, "rubric");
    if (items.isEmpty() || items.size() > MAX_RUBRIC_ITEMS) {
      throw new RequestException(400, "Send between 1 and " + MAX_RUBRIC_ITEMS + " rubric items.");
    }
    List<RubricItem> rubric = new ArrayList<>();
    for (Object entry : items) {
      Map<String, Object> item = object(entry, "Each rubric item");
      String area = text(item, "area", 32);
      if (!AREA.matcher(area).matches()) {
        throw new RequestException(400, "Rubric area " + area + " is not an area id such as correctness.");
      }
      String mark = item.get("mark") instanceof String m ? m : null;
      if (mark == null || !MARKS.contains(mark)) {
        throw new RequestException(400, "Mark every rubric item met, partly or missed before asking for a review: "
            + area + " has no mark.");
      }
      rubric.add(new RubricItem(area, text(item, "name", 120), text(item, "item", 400), mark));
    }
    return List.copyOf(rubric);
  }

  private static List<SourceFile> files(Object value) throws RequestException {
    List<Object> items = array(value, "files");
    if (items.isEmpty() || items.size() > MAX_FILES) {
      throw new RequestException(400, "Send between 1 and " + MAX_FILES + " files.");
    }
    List<SourceFile> files = new ArrayList<>();
    Set<String> paths = new HashSet<>();
    int total = 0;
    for (Object entry : items) {
      Map<String, Object> file = object(entry, "Each file");
      String path = file.get("path") instanceof String p ? p : null;
      if (path == null || !PATH.matcher(path).matches()) {
        throw new RequestException(400, "File path " + path + " is not a .java path such as shop/Checkout.java.");
      }
      if (!paths.add(path)) {
        throw new RequestException(400, "File " + path + " is listed twice.");
      }
      String source = file.get("source") instanceof String s ? s : null;
      if (source == null) {
        throw new RequestException(400, "File " + path + " has no source.");
      }
      total += source.getBytes(StandardCharsets.UTF_8).length;
      if (total > MAX_SOURCE_BYTES) {
        throw new RequestException(413, "A review takes at most " + MAX_SOURCE_BYTES / 1024 + " KB of source.");
      }
      files.add(new SourceFile(path, source));
    }
    return List.copyOf(files);
  }

  private static String text(Map<String, Object> json, String key, int max) throws RequestException {
    if (!(json.get(key) instanceof String value) || value.isBlank()) {
      throw new RequestException(400, "The request needs a \"" + key + "\" string.");
    }
    if (value.length() > max) {
      throw new RequestException(413, "\"" + key + "\" is longer than " + max + " characters.");
    }
    return value.trim();
  }

  private static Map<String, Object> object(Object value, String what) throws RequestException {
    try {
      return Json.asObject(value, what);
    } catch (IllegalArgumentException e) {
      throw new RequestException(400, e.getMessage());
    }
  }

  private static List<Object> array(Object value, String what) throws RequestException {
    try {
      return Json.asArray(value, "\"" + what + "\"");
    } catch (IllegalArgumentException e) {
      throw new RequestException(400, e.getMessage());
    }
  }
}
