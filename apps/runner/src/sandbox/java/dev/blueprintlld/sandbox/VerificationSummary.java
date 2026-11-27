package dev.blueprintlld.sandbox;

import java.nio.file.Path;
import java.util.List;
import java.util.Map;

/** Prints a readable summary of a content verification report. */
final class VerificationSummary {
  private VerificationSummary() {}

  /** Prints one line per entry, the problems of failed entries, and the totals. */
  @SuppressWarnings("unchecked")
  static void print(Map<String, Object> report, Path reportFile) {
    System.out.println("Verified java-content with javac --release " + report.get("release")
        + " on JDK " + report.get("javaVersion"));
    List<Map<String, Object>> units = (List<Map<String, Object>>) report.get("units");
    List<Map<String, Object>> exercises = (List<Map<String, Object>>) report.get("exercises");
    List<Map<String, Object>> snippets = (List<Map<String, Object>>) report.get("snippets");
    units.forEach(unit -> line(unit, unit.get("id") + detail(unit)));
    exercises.forEach(exercise -> line(exercise, "exercise " + exercise.get("id") + detail(exercise)));
    snippets.forEach(snippet -> line(snippet, "snippet " + snippet.get("id")));
    System.out.println("Units " + okCount(units) + ", exercises " + okCount(exercises)
        + ", snippets " + okCount(snippets) + ".");
    System.out.println(Boolean.TRUE.equals(report.get("ok"))
        ? "All content verified. Report: " + reportFile
        : "Verification FAILED. Report: " + reportFile);
  }

  @SuppressWarnings("unchecked")
  private static void line(Map<String, Object> entry, String label) {
    boolean ok = Boolean.TRUE.equals(entry.get("ok"));
    System.out.println((ok ? "  ok      " : "  FAILED  ") + label);
    if (!ok) {
      for (Object problem : (List<Object>) entry.get("problems")) {
        System.out.println("          - " + problem);
      }
    }
  }

  @SuppressWarnings("unchecked")
  private static String detail(Map<String, Object> entry) {
    if (entry.containsKey("starter")) {
      Map<String, Object> starter = (Map<String, Object>) entry.get("starter");
      Map<String, Object> solution = (Map<String, Object>) entry.get("solution");
      List<Object> tests = (List<Object>) solution.get("tests");
      return " (starter fails " + starter.get("failed") + " tests; solution passes "
          + (tests.size() - ((Number) solution.get("failed")).intValue()) + " of " + tests.size() + ")";
    }
    Object tests = entry.get("tests");
    int count = tests instanceof List<?> list ? list.size() : 0;
    return count == 0 ? "" : " (" + count + (count == 1 ? " test)" : " tests)");
  }

  private static String okCount(List<Map<String, Object>> entries) {
    long ok = entries.stream().filter(entry -> Boolean.TRUE.equals(entry.get("ok"))).count();
    return ok + "/" + entries.size() + " ok";
  }
}
