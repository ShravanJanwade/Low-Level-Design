package dev.blueprintlld.sandbox;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TimeZone;
import java.util.function.Function;
import java.util.stream.Stream;

/** Verifies every unit, exercise and snippet in java-content and writes report.json. */
public final class ContentVerifier {
  private static final Set<String> ALL_TEST_ROLES = Set.of("test", "hidden", "design");
  private static final Map<String, String> EXERCISE_FOLDERS = exerciseFolders();

  private final Path contentDir;
  private final int release;
  private final Path scratch;
  private final String filter;

  private ContentVerifier(Path contentDir, int release, Path scratch, String filter) {
    this.contentDir = contentDir;
    this.release = release;
    this.scratch = scratch;
    this.filter = filter;
  }

  /**
   * {@code ContentVerifier <javaContentDir> <outDir> [--release 17] [--filter text]}; exits 1 if
   * anything fails. With {@code --filter}, only ids containing the text are verified and the result
   * goes to {@code <outDir>/parts/<filter>.json}, which the extract tool merges into the report.
   */
  public static void main(String[] args) throws Exception {
    if (args.length < 2) {
      System.err.println("Usage: ContentVerifier <javaContentDir> <outDir> [--release 17] [--filter text]");
      System.exit(64);
    }
    // Output captured here is shown as "what CI captured", so it must not depend on the machine:
    // the same locale and time zone as the runner's child JVM (see ChildProcess).
    Locale.setDefault(Locale.US);
    TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
    Path content = Path.of(args[0]).toAbsolutePath().normalize();
    Path out = Path.of(args[1]).toAbsolutePath().normalize();
    String filter = optionOf(args, "--filter");
    Map<String, Object> report = verify(content, releaseOf(args), filter);
    Path reportFile =
        filter == null
            ? out.resolve("report.json")
            : out.resolve("parts").resolve(filter.replaceAll("[^A-Za-z0-9._-]", "_") + ".json");
    Files.createDirectories(reportFile.getParent());
    Files.writeString(reportFile, Json.writePretty(report) + "\n", StandardCharsets.UTF_8);
    VerificationSummary.print(report, reportFile);
    System.exit(Boolean.TRUE.equals(report.get("ok")) ? 0 : 1);
  }

  /** Verifies the java-content folder at {@code contentDir} and returns the report. */
  public static Map<String, Object> verify(Path contentDir, int release) throws IOException {
    return verify(contentDir, release, null);
  }

  /** Verifies only the ids that contain {@code filter}, or everything when it is null. */
  public static Map<String, Object> verify(Path contentDir, int release, String filter)
      throws IOException {
    Path scratch = Files.createTempDirectory("blueprint-verify-");
    try {
      return new ContentVerifier(contentDir, release, scratch, filter).verifyAll();
    } finally {
      WorkFiles.deleteRecursively(scratch);
    }
  }

  private static int releaseOf(String[] args) {
    String value = optionOf(args, "--release");
    return value == null ? 17 : Integer.parseInt(value);
  }

  private static String optionOf(String[] args, String name) {
    for (int i = 2; i + 1 < args.length; i++) {
      if (args[i].equals(name)) {
        return args[i + 1];
      }
    }
    return null;
  }

  private boolean wanted(String id) {
    return filter == null || id.contains(filter);
  }

  /** Units and snippets whose folder ends in -java21 show Java 21 features, so they compile at 21. */
  private int releaseFor(Path dir) {
    return dir.getFileName().toString().endsWith("-java21") ? Math.max(release, 21) : release;
  }

  private Map<String, Object> verifyAll() throws IOException {
    List<Map<String, Object>> units = new ArrayList<>();
    for (Path lesson : subfolders(contentDir.resolve("lessons"))) {
      for (Path unit : subfolders(lesson)) {
        String id = "lessons/" + lesson.getFileName() + "/" + unit.getFileName();
        if (wanted(id)) {
          units.add(verifyUnit(id, unit));
        }
      }
    }
    List<Map<String, Object>> exercises = new ArrayList<>();
    for (Path exercise : subfolders(contentDir.resolve("exercises"))) {
      if (wanted(exercise.getFileName().toString())) {
        exercises.add(verifyExercise(exercise));
      }
    }
    List<Map<String, Object>> snippets = new ArrayList<>();
    for (Path snippet : subfolders(contentDir.resolve("snippets"))) {
      if (wanted(snippet.getFileName().toString())) {
        snippets.add(verifySnippet(snippet));
      }
    }
    // The problem bank: java-content/problems/<problem>/<part or unit>. A folder with an
    // exercise.json is one part (P1, P2, P3), verified like an exercise whose id is
    // "<problem>-<part>"; any other folder is a unit, such as an extension's before or after.
    for (Path problem : subfolders(contentDir.resolve("problems"))) {
      for (Path sub : subfolders(problem)) {
        if (Files.isRegularFile(sub.resolve("exercise.json"))) {
          String id = problem.getFileName() + "-" + sub.getFileName();
          if (wanted(id)) {
            exercises.add(verifyExercise(sub, id));
          }
        } else {
          String id = "problems/" + problem.getFileName() + "/" + sub.getFileName();
          if (wanted(id)) {
            units.add(verifyUnit(id, sub));
          }
        }
      }
    }
    return report(units, exercises, snippets);
  }

  private Map<String, Object> report(
      List<Map<String, Object>> units,
      List<Map<String, Object>> exercises,
      List<Map<String, Object>> snippets) {
    boolean ok =
        Stream.of(units, exercises, snippets)
            .flatMap(List::stream)
            .allMatch(entry -> Boolean.TRUE.equals(entry.get("ok")));
    Map<String, Object> report = new LinkedHashMap<>();
    report.put("generatedAt", Instant.now().toString());
    report.put("javaVersion", System.getProperty("java.version"));
    report.put("release", release);
    report.put("filter", filter);
    report.put("ok", ok);
    report.put("units", units);
    report.put("exercises", exercises);
    report.put("snippets", snippets);
    return report;
  }

  private Map<String, Object> verifyUnit(String id, Path dir) throws IOException {
    List<String> problems = new ArrayList<>();
    Map<String, Object> entry = new LinkedHashMap<>();
    entry.put("id", id);
    entry.put("files", fileList(dir));
    List<JavaCompile.Source> files = sources(dir, "", ContentVerifier::roleByName);
    if (files.isEmpty()) {
      problems.add("The unit has no .java files");
    } else {
      try (InProcessBuild build = InProcessBuild.compile(files, scratch, releaseFor(dir))) {
        runUnit(build, entry, problems, false);
      }
    }
    return finish(entry, problems);
  }

  private void runUnit(
      InProcessBuild build, Map<String, Object> entry, List<String> problems, boolean anyMain) {
    entry.put("compile", build.outcome().toJson());
    entry.put("tests", List.of());
    entry.put("mainClass", null);
    entry.put("stdout", "");
    entry.put("stderr", "");
    if (!build.outcome().ok()) {
      problems.add("Does not compile: " + firstError(build.outcome()));
      return;
    }
    List<Map<String, Object>> tests = build.runTests(Set.of("test"), null);
    entry.put("tests", tests);
    notPassing(tests).forEach(test -> problems.add("Test did not pass: " + describe(test)));
    String mainClass = build.findMainClass(Set.of("main"), null, anyMain);
    entry.put("mainClass", mainClass);
    if (mainClass != null) {
      putMainRun(build.runMain(mainClass), entry, problems);
    } else if (anyMain) {
      problems.add("Add a class named Main with a main method; its output is the answer key");
    }
  }

  private Map<String, Object> verifySnippet(Path dir) throws IOException {
    List<String> problems = new ArrayList<>();
    Map<String, Object> entry = new LinkedHashMap<>();
    entry.put("id", dir.getFileName().toString());
    entry.put("files", fileList(dir));
    List<JavaCompile.Source> files = sources(dir, "", ContentVerifier::roleByName);
    if (files.isEmpty()) {
      problems.add("The snippet has no .java files");
    } else {
      try (InProcessBuild build = InProcessBuild.compile(files, scratch, releaseFor(dir))) {
        runUnit(build, entry, problems, true);
      }
    }
    return finish(entry, problems);
  }

  private Map<String, Object> verifyExercise(Path dir) throws IOException {
    return verifyExercise(dir, dir.getFileName().toString());
  }

  private Map<String, Object> verifyExercise(Path dir, String id) throws IOException {
    List<String> problems = new ArrayList<>();
    Map<String, Object> meta = readMeta(dir.resolve("exercise.json"), problems);
    Map<String, List<JavaCompile.Source>> byFolder = new LinkedHashMap<>();
    Map<String, Object> files = new LinkedHashMap<>();
    for (Map.Entry<String, String> folder : EXERCISE_FOLDERS.entrySet()) {
      Path path = dir.resolve(folder.getKey());
      byFolder.put(folder.getKey(), sources(path, folder.getKey() + "/", rel -> folder.getValue()));
      files.put(folder.getKey(), fileList(path));
    }
    List<JavaCompile.Source> tests = new ArrayList<>();
    for (String folder : List.of("test-visible", "test-hidden", "design-checks")) {
      tests.addAll(byFolder.get(folder));
    }
    checkPresence(byFolder, tests, problems);
    TestRun.Repeat repeat = repeatOf(meta, problems);
    Map<String, Object> entry = new LinkedHashMap<>();
    entry.put("id", id);
    entry.put("meta", meta);
    entry.put("files", files);
    entry.put("starter", verifyStarter(with(byFolder.get("starter"), tests), repeat, problems));
    entry.put("solution", verifySolution(with(byFolder.get("solution"), tests), repeat, meta, problems));
    checkUnchanged(meta, dir, problems);
    return finish(entry, problems);
  }

  private static void checkPresence(
      Map<String, List<JavaCompile.Source>> byFolder,
      List<JavaCompile.Source> tests,
      List<String> problems) {
    for (String folder : List.of("starter", "solution")) {
      if (byFolder.get(folder).isEmpty()) {
        problems.add(folder + "/ has no .java files");
      }
    }
    if (tests.isEmpty()) {
      problems.add("No tests: add files to test-visible/, test-hidden/ or design-checks/");
    }
  }

  private Map<String, Object> verifyStarter(
      List<JavaCompile.Source> files, TestRun.Repeat repeat, List<String> problems)
      throws IOException {
    Map<String, Object> result = new LinkedHashMap<>();
    try (InProcessBuild build = InProcessBuild.compile(files, scratch, release)) {
      result.put("compile", build.outcome().toJson());
      result.put("tests", List.of());
      result.put("failed", 0);
      if (!build.outcome().ok()) {
        problems.add("The starter does not compile: " + firstError(build.outcome()));
        return result;
      }
      List<Map<String, Object>> tests = build.runTests(ALL_TEST_ROLES, repeat);
      long failed = tests.stream().filter(test -> "failed".equals(test.get("status"))).count();
      result.put("tests", tests);
      result.put("failed", failed);
      if (failed == 0) {
        problems.add("The starter passes every test; it must fail at least one, "
            + "so the exercise does not start out solved");
      }
    }
    return result;
  }

  private Map<String, Object> verifySolution(
      List<JavaCompile.Source> files,
      TestRun.Repeat repeat,
      Map<String, Object> meta,
      List<String> problems)
      throws IOException {
    Map<String, Object> result = new LinkedHashMap<>();
    try (InProcessBuild build = InProcessBuild.compile(files, scratch, release)) {
      result.put("compile", build.outcome().toJson());
      result.put("tests", List.of());
      result.put("failed", 0);
      result.put("mainClass", null);
      result.put("stdout", "");
      result.put("stderr", "");
      if (!build.outcome().ok()) {
        problems.add("The reference solution does not compile: " + firstError(build.outcome()));
        return result;
      }
      List<Map<String, Object>> tests = build.runTests(ALL_TEST_ROLES, repeat);
      List<Map<String, Object>> failing = notPassing(tests);
      result.put("tests", tests);
      result.put("failed", failing.size());
      if (tests.isEmpty()) {
        problems.add("No tests ran against the reference solution");
      }
      failing.forEach(test -> problems.add("The reference solution fails " + describe(test)));
      String mainClass = build.findMainClass(Set.of("main"), Json.optString(meta, "mainClass"), false);
      result.put("mainClass", mainClass);
      if (mainClass != null) {
        putMainRun(build.runMain(mainClass), result, problems);
      }
    }
    return result;
  }

  private void checkUnchanged(Map<String, Object> meta, Path dir, List<String> problems)
      throws IOException {
    Object listed = meta.get("unchangedFiles");
    if (listed == null) {
      return;
    }
    for (Object item : Json.asArray(listed, "unchangedFiles")) {
      String path = String.valueOf(item);
      Path starter = dir.resolve("starter").resolve(path);
      Path solution = dir.resolve("solution").resolve(path);
      if (!Files.isRegularFile(starter) || !Files.isRegularFile(solution)) {
        problems.add("unchangedFiles lists " + path + ", but it is missing from starter/ or solution/");
      } else if (!hashOf(starter).equals(hashOf(solution))) {
        problems.add(path + " is listed in unchangedFiles, so it must be identical in starter/ and solution/");
      }
    }
  }

  private static void putMainRun(
      InProcessBuild.MainRun run, Map<String, Object> entry, List<String> problems) {
    entry.put("stdout", run.stdout());
    entry.put("stderr", run.stderr());
    if (run.problem() != null) {
      problems.add(run.problem());
    }
  }

  private static Map<String, Object> readMeta(Path file, List<String> problems) throws IOException {
    if (!Files.isRegularFile(file)) {
      return new LinkedHashMap<>();
    }
    try {
      return Json.asObject(Json.parse(Files.readString(file, StandardCharsets.UTF_8)), "exercise.json");
    } catch (IllegalArgumentException e) {
      problems.add("exercise.json is not valid: " + e.getMessage());
      return new LinkedHashMap<>();
    }
  }

  private static TestRun.Repeat repeatOf(Map<String, Object> meta, List<String> problems) {
    Object value = meta.get("repeat");
    if (value == null) {
      return null;
    }
    try {
      Map<String, Object> repeat = Json.asObject(value, "repeat");
      return new TestRun.Repeat(
          Json.optString(repeat, "tag"), ((Number) repeat.get("runs")).intValue());
    } catch (RuntimeException e) {
      problems.add("exercise.json \"repeat\" needs a string \"tag\" and a number \"runs\"");
      return null;
    }
  }

  private static List<Map<String, Object>> notPassing(List<Map<String, Object>> tests) {
    return tests.stream().filter(test -> !"passed".equals(test.get("status"))).toList();
  }

  private static String describe(Map<String, Object> test) {
    String name = "\"" + test.get("displayName") + "\" (" + test.get("className") + ")";
    Object message = test.get("message");
    return name + " [" + test.get("status") + "]" + (message == null ? "" : ": " + message);
  }

  private static String firstError(JavaCompile.Outcome outcome) {
    for (Map<String, Object> diagnostic : outcome.diagnostics()) {
      if ("error".equals(diagnostic.get("severity"))) {
        return diagnostic.get("path") + ":" + diagnostic.get("line") + ": " + diagnostic.get("message");
      }
    }
    return "javac reported no error message";
  }

  private static Map<String, Object> finish(Map<String, Object> entry, List<String> problems) {
    entry.put("ok", problems.isEmpty());
    entry.put("problems", problems);
    return entry;
  }

  private static List<JavaCompile.Source> with(
      List<JavaCompile.Source> main, List<JavaCompile.Source> tests) {
    List<JavaCompile.Source> all = new ArrayList<>(main);
    all.addAll(tests);
    return all;
  }

  private static String roleByName(String relativePath) {
    return relativePath.endsWith("Test.java") ? "test" : "main";
  }

  private static List<JavaCompile.Source> sources(
      Path folder, String prefix, Function<String, String> roleOf) throws IOException {
    List<JavaCompile.Source> sources = new ArrayList<>();
    for (Path file : javaFiles(folder)) {
      String relative = relative(folder, file);
      sources.add(new JavaCompile.Source(prefix + relative, roleOf.apply(relative), file));
    }
    return sources;
  }

  private static List<Map<String, Object>> fileList(Path folder) throws IOException {
    List<Map<String, Object>> files = new ArrayList<>();
    for (Path file : javaFiles(folder)) {
      Map<String, Object> entry = new LinkedHashMap<>();
      entry.put("path", relative(folder, file));
      entry.put("sha256", hashOf(file));
      files.add(entry);
    }
    return files;
  }

  private static List<Path> javaFiles(Path folder) throws IOException {
    if (!Files.isDirectory(folder)) {
      return List.of();
    }
    try (Stream<Path> walk = Files.walk(folder)) {
      return walk.filter(Files::isRegularFile)
          .filter(path -> path.getFileName().toString().endsWith(".java"))
          .sorted(Comparator.comparing(path -> relative(folder, path)))
          .toList();
    }
  }

  private static List<Path> subfolders(Path folder) throws IOException {
    if (!Files.isDirectory(folder)) {
      return List.of();
    }
    try (Stream<Path> list = Files.list(folder)) {
      return list.filter(Files::isDirectory).sorted().toList();
    }
  }

  private static String relative(Path folder, Path file) {
    return folder.relativize(file).toString().replace('\\', '/');
  }

  private static String hashOf(Path file) throws IOException {
    return Hashes.sha256(Files.readString(file, StandardCharsets.UTF_8));
  }

  private static Map<String, String> exerciseFolders() {
    Map<String, String> folders = new LinkedHashMap<>();
    folders.put("starter", "main");
    folders.put("solution", "main");
    folders.put("test-visible", "test");
    folders.put("test-hidden", "hidden");
    folders.put("design-checks", "design");
    return folders;
  }
}
