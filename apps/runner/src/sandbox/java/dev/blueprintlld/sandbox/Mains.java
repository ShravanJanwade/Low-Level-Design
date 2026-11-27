package dev.blueprintlld.sandbox;

import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Set;

/** Finds, checks and calls {@code public static void main(String[] args)} methods. */
public final class Mains {
  private static final Set<String> HARNESS_PREFIXES =
      Set.of("dev.blueprintlld.sandbox.", "java.lang.reflect.", "jdk.internal.reflect.", "sun.reflect.");

  private Mains() {}

  /** The class's {@code public static void main(String[])}, or null when it has none. */
  public static Method mainMethod(Class<?> type) {
    try {
      Method main = type.getDeclaredMethod("main", String[].class);
      int modifiers = main.getModifiers();
      boolean valid =
          Modifier.isPublic(modifiers)
              && Modifier.isStatic(modifiers)
              && main.getReturnType() == void.class;
      return valid ? main : null;
    } catch (NoSuchMethodException | LinkageError e) {
      return null;
    }
  }

  /** The top-level classes among {@code classNames} that declare a main method, in input order. */
  public static List<String> classesWithMain(Collection<String> classNames, ClassLoader loader) {
    List<String> found = new ArrayList<>();
    for (String name : classNames) {
      if (name.contains("$")) {
        continue;
      }
      try {
        if (mainMethod(Class.forName(name, false, loader)) != null) {
          found.add(name);
        }
      } catch (ClassNotFoundException | LinkageError e) {
        // A class that cannot be loaded cannot be the program's entry point.
      }
    }
    return found;
  }

  /** Calls {@code main} with no arguments; exceptions thrown by the program propagate unwrapped. */
  public static void invoke(Method main) throws Throwable {
    main.setAccessible(true);
    try {
      main.invoke(null, (Object) new String[0]);
    } catch (java.lang.reflect.InvocationTargetException e) {
      throw e.getCause();
    }
  }

  /** Prints an uncaught exception the way the {@code java} launcher does, minus harness frames. */
  public static void printUncaught(Throwable failure) {
    for (Throwable t = failure; t != null; t = t.getCause() == t ? null : t.getCause()) {
      t.setStackTrace(withoutHarness(t.getStackTrace()));
    }
    System.err.print("Exception in thread \"main\" ");
    failure.printStackTrace(System.err);
    System.err.flush();
  }

  private static StackTraceElement[] withoutHarness(StackTraceElement[] frames) {
    List<StackTraceElement> kept = new ArrayList<>();
    for (StackTraceElement frame : frames) {
      if (HARNESS_PREFIXES.stream().noneMatch(frame.getClassName()::startsWith)) {
        kept.add(frame);
      }
    }
    return kept.toArray(new StackTraceElement[0]);
  }
}
