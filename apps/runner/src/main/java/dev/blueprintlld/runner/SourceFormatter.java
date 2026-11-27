package dev.blueprintlld.runner;

import com.google.googlejavaformat.FormatterDiagnostic;
import com.google.googlejavaformat.java.Formatter;
import com.google.googlejavaformat.java.FormatterException;
import com.google.googlejavaformat.java.JavaFormatterOptions;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Formats Java source with google-java-format in its AOSP style (4-space indents), which matches every
 * example in the app. Parse errors come back as line, column and message.
 */
final class SourceFormatter {
  private final Formatter formatter =
      new Formatter(JavaFormatterOptions.builder().style(JavaFormatterOptions.Style.AOSP).build());

  /** The {@code /format} response for {@code source}. */
  Map<String, Object> format(String source) {
    Map<String, Object> response = new LinkedHashMap<>();
    try {
      response.put("formatted", formatter.formatSource(source));
      response.put("error", null);
    } catch (FormatterException e) {
      response.put("formatted", null);
      response.put("error", error(e));
    } catch (RuntimeException | LinkageError e) {
      response.put("formatted", null);
      response.put("error", error(1, 1, "The formatter could not run on this JDK: " + e));
    }
    return response;
  }

  private static Map<String, Object> error(FormatterException e) {
    if (e.diagnostics().isEmpty()) {
      return error(1, 1, e.getMessage());
    }
    FormatterDiagnostic first = e.diagnostics().get(0);
    return error(Math.max(first.line(), 1), Math.max(first.column(), 1), first.message());
  }

  private static Map<String, Object> error(int line, int column, String message) {
    Map<String, Object> error = new LinkedHashMap<>();
    error.put("line", line);
    error.put("column", column);
    error.put("message", message);
    return error;
  }
}
