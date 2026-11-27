package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.blueprintlld.sandbox.ContentVerifier;
import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

/** Runs the content verifier over a small fixture tree, and over a broken copy of it. */
@DisplayName("ContentVerifier")
@SuppressWarnings("unchecked")
class ContentVerifierTest {

  private static Path fixture() throws URISyntaxException {
    return Path.of(ContentVerifierTest.class.getResource("/fixture-content").toURI());
  }

  private static Map<String, Object> only(Map<String, Object> report, String key) {
    List<Map<String, Object>> entries = (List<Map<String, Object>>) report.get(key);
    assertEquals(1, entries.size(), key);
    return entries.get(0);
  }

  @Test
  @DisplayName("verifies a correct tree and captures program output")
  void verifiesFixture() throws Exception {
    Map<String, Object> report = ContentVerifier.verify(fixture(), 17);

    assertEquals(true, report.get("ok"), () -> String.valueOf(report));
    Map<String, Object> unit = only(report, "units");
    assertEquals("lessons/lesson-0-0-fixture/example", unit.get("id"));
    assertEquals("shop.Main", unit.get("mainClass"));
    assertEquals("Total: 425\n", unit.get("stdout"));

    Map<String, Object> exercise = only(report, "exercises");
    Map<String, Object> starter = (Map<String, Object>) exercise.get("starter");
    Map<String, Object> solution = (Map<String, Object>) exercise.get("solution");
    assertTrue(((Number) starter.get("failed")).intValue() >= 1);
    assertEquals(0, ((Number) solution.get("failed")).intValue());
    assertEquals("Hello, Ada!\n", solution.get("stdout"));
    Map<String, Object> repeated = ((List<Map<String, Object>>) solution.get("tests")).stream()
        .filter(test -> "countsConcurrently".equals(test.get("methodName")))
        .findFirst()
        .orElseThrow();
    assertEquals(20, repeated.get("runs"));
    assertEquals(20, repeated.get("passedRuns"));

    assertEquals("false\ntrue\n", only(report, "snippets").get("stdout"));
  }

  @Test
  @DisplayName("fails when the starter is already solved and an unchanged file differs")
  void catchesBrokenExercise(@TempDir Path copy) throws Exception {
    copyTree(fixture(), copy);
    Path exercise = copy.resolve("exercises/fixture-greeter");
    Files.copy(exercise.resolve("solution/greet/Greeter.java"),
        exercise.resolve("starter/greet/Greeter.java"),
        java.nio.file.StandardCopyOption.REPLACE_EXISTING);
    Files.writeString(exercise.resolve("solution/greet/Main.java"),
        Files.readString(exercise.resolve("solution/greet/Main.java")).replace("Ada", "Grace"));

    Map<String, Object> report = ContentVerifier.verify(copy, 17);

    assertFalse((Boolean) report.get("ok"));
    List<String> problems = (List<String>) only(report, "exercises").get("problems");
    assertTrue(problems.stream().anyMatch(p -> p.startsWith("The starter passes every test")), problems::toString);
    assertTrue(problems.stream().anyMatch(p -> p.contains("unchangedFiles")), problems::toString);
  }

  private static void copyTree(Path from, Path to) throws IOException {
    try (Stream<Path> walk = Files.walk(from)) {
      for (Path source : walk.toList()) {
        Path target = to.resolve(from.relativize(source).toString());
        if (Files.isDirectory(source)) {
          Files.createDirectories(target);
        } else {
          Files.copy(source, target);
        }
      }
    }
  }
}
