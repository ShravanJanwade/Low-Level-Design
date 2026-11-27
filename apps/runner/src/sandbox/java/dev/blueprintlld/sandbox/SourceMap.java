package dev.blueprintlld.sandbox;

import java.util.ArrayList;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

/** Maps compiled classes back to the submitted files that declared them, for roles and locations. */
public final class SourceMap {
  private static final int MAX_TRACE_LINES = 20;

  private final Map<String, String> classToPath;
  private final Map<String, String> pathToRole;

  /** Creates a map from javac's class-to-file record and each file's role. */
  public SourceMap(Map<String, String> classToPath, Map<String, String> pathToRole) {
    this.classToPath = Map.copyOf(classToPath);
    this.pathToRole = Map.copyOf(pathToRole);
  }

  /** The request path of the file that declared {@code className}, or null. */
  public String pathOf(String className) {
    if (className == null) {
      return null;
    }
    String path = classToPath.get(className);
    if (path != null) {
      return path;
    }
    int dollar = className.indexOf('$');
    return dollar > 0 ? classToPath.get(className.substring(0, dollar)) : null;
  }

  /** The role of the file that declared {@code className}, or null. */
  public String roleOf(String className) {
    String path = pathOf(className);
    return path == null ? null : pathToRole.get(path);
  }

  /** Top-level classes declared by files whose role is in {@code roles}, sorted by name. */
  public List<String> topLevelClasses(Set<String> roles) {
    Set<String> names = new TreeSet<>();
    for (Map.Entry<String, String> entry : classToPath.entrySet()) {
      if (!entry.getKey().contains("$") && roles.contains(pathToRole.get(entry.getValue()))) {
        names.add(entry.getKey());
      }
    }
    return new ArrayList<>(names);
  }

  /** The deepest stack frame that belongs to a submitted file, as {@code {path, line}}. */
  public Map<String, Object> location(Throwable failure) {
    Set<Throwable> seen = Collections.newSetFromMap(new IdentityHashMap<>());
    for (Throwable t = failure; t != null && seen.add(t); t = t.getCause()) {
      for (StackTraceElement frame : t.getStackTrace()) {
        String path = pathOf(frame.getClassName());
        if (path != null && frame.getLineNumber() > 0) {
          Map<String, Object> location = new LinkedHashMap<>();
          location.put("path", path);
          location.put("line", frame.getLineNumber());
          return location;
        }
      }
    }
    return null;
  }

  /** The exception lines plus only the frames from submitted files, at most 20 lines. */
  public String trimmedTrace(Throwable failure) {
    if (failure == null) {
      return null;
    }
    List<String> lines = new ArrayList<>();
    Set<Throwable> seen = Collections.newSetFromMap(new IdentityHashMap<>());
    boolean first = true;
    for (Throwable t = failure; t != null && seen.add(t); t = t.getCause()) {
      addLine(lines, (first ? "" : "Caused by: ") + t);
      for (StackTraceElement frame : t.getStackTrace()) {
        if (pathOf(frame.getClassName()) != null) {
          addLine(lines, "\tat " + format(frame));
        }
      }
      first = false;
    }
    return String.join("\n", lines);
  }

  private static void addLine(List<String> lines, String line) {
    if (lines.size() < MAX_TRACE_LINES) {
      lines.add(line);
    }
  }

  private static String format(StackTraceElement frame) {
    String where =
        frame.getFileName() == null
            ? "Unknown Source"
            : frame.getFileName() + (frame.getLineNumber() > 0 ? ":" + frame.getLineNumber() : "");
    return frame.getClassName() + "." + frame.getMethodName() + "(" + where + ")";
  }
}
