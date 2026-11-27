package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.ImportTree;
import com.sun.source.tree.PackageTree;
import com.sun.source.util.TreeScanner;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import javax.tools.Diagnostic;
import javax.tools.JavaFileObject;

/**
 * Live errors: javac's diagnostics for every file, with ranges that cover one name rather than a
 * whole class, plus a hint for each import that nothing uses.
 */
final class Diagnostics {
  private Diagnostics() {}

  /** One problem in one file. */
  record Problem(String path, int start, int end, long line, long column, String severity, String code, String message) {
    Map<String, Object> json() {
      Map<String, Object> json = new LinkedHashMap<>();
      json.put("path", path);
      json.put("start", start);
      json.put("end", end);
      json.put("line", line);
      json.put("column", column);
      json.put("severity", severity);
      json.put("code", code);
      json.put("message", message);
      return json;
    }
  }

  /** The {@code diagnostics} response for all files. */
  static Map<String, Object> check(Env env, List<SourceFile> files, int release) {
    Session session = env.session(files, release).analyze();
    List<Map<String, Object>> list = new ArrayList<>();
    for (Problem problem : problems(session)) {
      list.add(problem.json());
    }
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    response.put("diagnostics", list);
    return response;
  }

  /** javac's errors and warnings, then the unused imports, for every file of {@code session}. */
  static List<Problem> problems(Session session) {
    List<Problem> problems = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    Set<String> errorLines = new HashSet<>();
    for (Diagnostic<? extends JavaFileObject> d : session.diagnostics) {
      String severity = switch (d.getKind()) {
        case ERROR -> "error";
        case WARNING, MANDATORY_WARNING -> "warning";
        default -> null;
      };
      String path = severity == null ? null : session.pathOf(d.getSource());
      Session.Unit unit = path == null ? null : session.units.get(path);
      if (unit == null) {
        continue;
      }
      int[] range = range(unit.text(), d);
      String message = d.getMessage(Locale.US);
      if (seen.add(path + ":" + range[0] + ":" + range[1] + ":" + message)) {
        problems.add(new Problem(path, range[0], range[1], d.getLineNumber(), d.getColumnNumber(), severity,
            d.getCode(), message));
        errorLines.add(path + ":" + d.getLineNumber());
      }
    }
    for (Session.Unit unit : session.units.values()) {
      unusedImports(session, unit, errorLines, problems);
    }
    return problems;
  }

  /**
   * The range to underline: javac's own, unless it spans several lines (a whole class or method),
   * in which case only the word at javac's preferred position.
   */
  static int[] range(String text, Diagnostic<?> d) {
    int length = text.length();
    long position = d.getPosition();
    long start = d.getStartPosition() >= 0 ? d.getStartPosition() : position;
    long end = d.getEndPosition() >= start ? d.getEndPosition() : start;
    start = Math.max(0, Math.min(start, length));
    end = Math.max(start, Math.min(end, length));
    if (Lexer.lineEnd(text, (int) start) < end) {
      start = Math.max(0, Math.min(position >= 0 ? position : start, length));
      end = Lexer.identifierEnd(text, (int) start);
    }
    if (end == start) {
      end = Lexer.identifierEnd(text, (int) start);
      if (end == start) {
        end = Math.min(start + 1, length);
      }
    }
    return new int[] {(int) start, (int) end};
  }

  private static void unusedImports(Session session, Session.Unit unit, Set<String> errorLines, List<Problem> problems) {
    if (unit.tree().getImports().isEmpty()) {
      return;
    }
    Set<String> used = new HashSet<>();
    new TreeScanner<Void, Void>() {
      @Override
      public Void visitImport(ImportTree node, Void unused) {
        return null;
      }

      @Override
      public Void visitPackage(PackageTree node, Void unused) {
        return null;
      }

      @Override
      public Void visitIdentifier(IdentifierTree node, Void unused) {
        used.add(node.getName().toString());
        return null;
      }
    }.scan(unit.tree(), null);
    String text = unit.text();
    for (ImportTree tree : unit.tree().getImports()) {
      String name = tree.getQualifiedIdentifier().toString();
      String simple = name.substring(name.lastIndexOf('.') + 1);
      long start = session.start(unit, tree);
      if (simple.equals("*") || used.contains(simple) || start < 0 || mentionedInDocs(text, simple)) {
        continue;
      }
      long line = lineOf(text, (int) start);
      if (errorLines.contains(unit.path() + ":" + line)) {
        continue;
      }
      int end = Lexer.lineEnd(text, (int) start);
      problems.add(new Problem(unit.path(), (int) start, end, line, 1, "hint", "unused.import",
          "The import " + name + " is never used."));
    }
  }

  /** Javadoc links count as uses, so an import kept only for {@code {@link Foo}} stays. */
  private static boolean mentionedInDocs(String text, String simple) {
    return text.contains("@link " + simple) || text.contains("@see " + simple) || text.contains("@throws " + simple)
        || text.contains("@linkplain " + simple);
  }

  private static long lineOf(String text, int offset) {
    long line = 1;
    for (int i = 0; i < offset && i < text.length(); i++) {
      if (text.charAt(i) == '\n') {
        line++;
      }
    }
    return line;
  }
}
