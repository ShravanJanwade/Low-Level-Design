package dev.blueprintlld.sandbox;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * What the service asks the child JVM to do, read from {@code job.json} in the work directory.
 *
 * @param mode {@code run}, {@code test} or {@code submit}
 * @param release the javac {@code --release} level
 * @param mainClass the class whose main method to run, or null to find the only one
 * @param sources the files to compile, already filtered for the mode
 * @param runRoles the roles whose classes are run as tests
 * @param repeat repeat settings for tagged tests, or null
 */
public record Job(
    String mode,
    int release,
    String mainClass,
    List<JavaCompile.Source> sources,
    Set<String> runRoles,
    TestRun.Repeat repeat) {

  /** Reads and validates {@code job.json} from {@code workDir}. */
  public static Job read(Path workDir) throws IOException {
    String text = Files.readString(workDir.resolve("job.json"), StandardCharsets.UTF_8);
    Map<String, Object> json = Json.asObject(Json.parse(text), "job");
    List<JavaCompile.Source> sources = new ArrayList<>();
    for (Object item : Json.asArray(json.get("sources"), "sources")) {
      Map<String, Object> source = Json.asObject(item, "source");
      sources.add(
          new JavaCompile.Source(
              Json.optString(source, "path"),
              Json.optString(source, "role"),
              workDir.resolve(Json.optString(source, "file"))));
    }
    Set<String> runRoles = new LinkedHashSet<>();
    for (Object role : Json.asArray(json.get("runRoles"), "runRoles")) {
      runRoles.add((String) role);
    }
    return new Job(
        Json.optString(json, "mode"),
        ((Number) json.get("release")).intValue(),
        Json.optString(json, "mainClass"),
        sources,
        runRoles,
        repeatOf(json.get("repeat")));
  }

  /** The role of every source path. */
  public Map<String, String> roles() {
    Map<String, String> roles = new LinkedHashMap<>();
    for (JavaCompile.Source source : sources) {
      roles.put(source.path(), source.role());
    }
    return roles;
  }

  private static TestRun.Repeat repeatOf(Object value) {
    if (value == null) {
      return null;
    }
    Map<String, Object> repeat = Json.asObject(value, "repeat");
    return new TestRun.Repeat(
        Json.optString(repeat, "tag"), ((Number) repeat.get("runs")).intValue());
  }
}
