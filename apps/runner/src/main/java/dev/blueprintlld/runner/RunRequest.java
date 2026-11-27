package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * A validated {@code /run}, {@code /test} or {@code /submit} request.
 *
 * @param mode which endpoint was called
 * @param files every submitted file, in request order
 * @param mainClass the class to run in run mode, or null to find the only main method
 * @param release the javac {@code --release} level, 17 or 21
 * @param unchanged files that must still match their original hash
 * @param repeat repeat settings for tagged tests, or null
 */
record RunRequest(
    Mode mode,
    List<SourceFile> files,
    String mainClass,
    int release,
    List<UnchangedFile> unchanged,
    Repeat repeat) {

  private static final Pattern PATH = Pattern.compile("^[A-Za-z0-9_$]+(/[A-Za-z0-9_$]+)*\\.java$");
  private static final Pattern CLASS_NAME =
      Pattern.compile("^[A-Za-z_$][A-Za-z0-9_$]*(\\.[A-Za-z_$][A-Za-z0-9_$]*)*$");
  private static final Pattern SHA256 = Pattern.compile("^[0-9a-f]{64}$");
  private static final Pattern TAG = Pattern.compile("^[A-Za-z0-9_.-]{1,64}$");

  /** The three execution endpoints and which file roles each compiles and runs. */
  enum Mode {
    RUN(EnumSet.of(Role.MAIN), EnumSet.noneOf(Role.class)),
    TEST(EnumSet.of(Role.MAIN, Role.TEST, Role.DESIGN), EnumSet.of(Role.TEST, Role.DESIGN)),
    SUBMIT(EnumSet.allOf(Role.class), EnumSet.of(Role.TEST, Role.HIDDEN, Role.DESIGN));

    private final Set<Role> compileRoles;
    private final Set<Role> runRoles;

    Mode(Set<Role> compileRoles, Set<Role> runRoles) {
      this.compileRoles = compileRoles;
      this.runRoles = runRoles;
    }

    String apiName() {
      return name().toLowerCase(Locale.ROOT);
    }

    Set<Role> compileRoles() {
      return compileRoles;
    }

    Set<Role> runRoles() {
      return runRoles;
    }
  }

  /** What a submitted file is: program code, a visible test, a hidden test or a design check. */
  enum Role {
    MAIN,
    TEST,
    HIDDEN,
    DESIGN;

    String apiName() {
      return name().toLowerCase(Locale.ROOT);
    }

    static Role parse(String value) throws RequestException {
      for (Role role : values()) {
        if (role.apiName().equals(value)) {
          return role;
        }
      }
      throw new RequestException(400, "Unknown file role \"" + value
          + "\". Use main, test, hidden or design.");
    }
  }

  /** One submitted Java file. */
  record SourceFile(String path, String source, Role role) {}

  /** A file the learner must not edit, identified by the hash of its original text. */
  record UnchangedFile(String path, String sha256) {}

  /** Run tests tagged {@code tag} {@code runs} times in total. */
  record Repeat(String tag, int runs) {}

  /** The files this request's mode compiles. */
  List<SourceFile> compiledFiles() {
    return files.stream().filter(file -> mode.compileRoles().contains(file.role())).toList();
  }

  /** Parses and validates a request body for {@code mode}. */
  static RunRequest parse(Mode mode, Object body) throws RequestException {
    Map<String, Object> json = object(body, "The request body");
    List<SourceFile> files = files(json.get("files"));
    RunRequest request = new RunRequest(
        mode,
        files,
        mainClass(json.get("mainClass")),
        release(json.get("release")),
        unchanged(json.get("unchanged")),
        repeat(json.get("repeat")));
    if (request.compiledFiles().isEmpty()) {
      throw new RequestException(400, "Nothing to compile for /" + mode.apiName()
          + ": send at least one file with role \"main\".");
    }
    return request;
  }

  private static List<SourceFile> files(Object value) throws RequestException {
    List<Object> items = array(value, "\"files\"");
    if (items.isEmpty()) {
      throw new RequestException(400, "\"files\" must contain at least one file.");
    }
    if (items.size() > Limits.MAX_FILES) {
      throw new RequestException(413, "Too many files: " + items.size() + " (the limit is "
          + Limits.MAX_FILES + ").");
    }
    List<SourceFile> files = new ArrayList<>();
    Set<String> paths = new HashSet<>();
    long totalBytes = 0;
    for (Object item : items) {
      SourceFile file = file(item);
      if (!paths.add(file.path())) {
        throw new RequestException(400, "The path " + file.path() + " appears twice.");
      }
      totalBytes += file.source().getBytes(StandardCharsets.UTF_8).length;
      files.add(file);
    }
    if (totalBytes > Limits.MAX_TOTAL_SOURCE_BYTES) {
      throw new RequestException(413, "The files add up to " + totalBytes / 1024
          + " KB of source; the limit is " + Limits.MAX_TOTAL_SOURCE_BYTES / 1024 + " KB.");
    }
    return files;
  }

  private static SourceFile file(Object item) throws RequestException {
    Map<String, Object> json = object(item, "Each file");
    String path = string(json, "path");
    if (path == null || !PATH.matcher(path).matches()) {
      throw new RequestException(400, "Invalid file path \"" + path + "\". Use a relative path such "
          + "as parkinglot/model/Spot.java, with / between folders.");
    }
    String source = string(json, "source");
    if (source == null) {
      throw new RequestException(400, "The file " + path + " has no \"source\".");
    }
    if (source.getBytes(StandardCharsets.UTF_8).length > Limits.MAX_FILE_BYTES) {
      throw new RequestException(413, "The file " + path + " is larger than "
          + Limits.MAX_FILE_BYTES / 1024 + " KB.");
    }
    return new SourceFile(path, source, Role.parse(string(json, "role")));
  }

  private static String mainClass(Object value) throws RequestException {
    if (value == null) {
      return null;
    }
    if (!(value instanceof String name) || !CLASS_NAME.matcher(name).matches()) {
      throw new RequestException(400, "\"mainClass\" must be a fully qualified class name, "
          + "such as dailygrind.pricing.Main.");
    }
    return name;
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

  private static List<UnchangedFile> unchanged(Object value) throws RequestException {
    if (value == null) {
      return List.of();
    }
    List<UnchangedFile> result = new ArrayList<>();
    for (Object item : array(value, "\"unchanged\"")) {
      Map<String, Object> json = object(item, "Each \"unchanged\" entry");
      String path = string(json, "path");
      String sha256 = string(json, "sha256");
      if (path == null || !PATH.matcher(path).matches() || sha256 == null
          || !SHA256.matcher(sha256).matches()) {
        throw new RequestException(400, "Each \"unchanged\" entry needs a valid \"path\" and a "
            + "64-character lowercase hex \"sha256\".");
      }
      result.add(new UnchangedFile(path, sha256));
    }
    return result;
  }

  private static Repeat repeat(Object value) throws RequestException {
    if (value == null) {
      return null;
    }
    Map<String, Object> json = object(value, "\"repeat\"");
    String tag = string(json, "tag");
    Object runs = json.get("runs");
    boolean validRuns = runs instanceof Number number && number.doubleValue() == number.intValue()
        && number.intValue() >= 1 && number.intValue() <= Limits.MAX_REPEAT_RUNS;
    if (tag == null || !TAG.matcher(tag).matches() || !validRuns) {
      throw new RequestException(400, "\"repeat\" needs a \"tag\" (letters, digits, . _ -) and "
          + "\"runs\" between 1 and " + Limits.MAX_REPEAT_RUNS + ".");
    }
    return new Repeat(tag, ((Number) runs).intValue());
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
