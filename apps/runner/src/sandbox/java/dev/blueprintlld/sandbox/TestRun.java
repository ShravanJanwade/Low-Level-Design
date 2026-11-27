package dev.blueprintlld.sandbox;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.platform.engine.TestExecutionResult;
import org.junit.platform.engine.TestSource;
import org.junit.platform.engine.TestTag;
import org.junit.platform.engine.discovery.DiscoverySelectors;
import org.junit.platform.engine.support.descriptor.ClassSource;
import org.junit.platform.engine.support.descriptor.MethodSource;
import org.junit.platform.launcher.Launcher;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.TagFilter;
import org.junit.platform.launcher.TestExecutionListener;
import org.junit.platform.launcher.TestIdentifier;
import org.junit.platform.launcher.TestPlan;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.opentest4j.AssertionFailedError;

/** Runs JUnit Platform tests on loaded classes and turns every executed test into a result entry. */
public final class TestRun {
  private static final List<String> FAILURE_KEYS =
      List.of("message", "expected", "actual", "exceptionClass", "location", "stackTrace");

  /** Re-runs tests carrying {@code tag} until each has run {@code runs} times in total. */
  public record Repeat(String tag, int runs) {}

  /** Receives each first-run result as soon as it is known, so partial results survive a crash. */
  public interface Sink {
    /** Called once per finished test of the first run. */
    void accept(Map<String, Object> entry);
  }

  private TestRun() {}

  /** Runs every test in {@code classes}; tagged tests are repeated when {@code repeat} asks. */
  public static List<Map<String, Object>> run(
      List<Class<?>> classes, SourceMap sources, Repeat repeat, Sink sink) {
    if (classes.isEmpty()) {
      return List.of();
    }
    Launcher launcher = LauncherFactory.create();
    Recorder first = new Recorder(sources, sink);
    launcher.execute(request(classes, null), first);
    if (repeat != null && repeat.runs() > 1 && first.hasTagged(repeat.tag())) {
      for (int run = 2; run <= repeat.runs(); run++) {
        Recorder again = new Recorder(sources, null);
        launcher.execute(request(classes, repeat.tag()), again);
        first.absorbRepeat(again);
      }
      first.settleRepeated(repeat.tag());
    }
    return first.entries();
  }

  private static LauncherDiscoveryRequest request(List<Class<?>> classes, String onlyTag) {
    LauncherDiscoveryRequestBuilder builder =
        LauncherDiscoveryRequestBuilder.request()
            .selectors(classes.stream().map(DiscoverySelectors::selectClass).toList())
            .configurationParameter("junit.jupiter.execution.parallel.enabled", "false");
    if (onlyTag != null) {
      builder.filters(TagFilter.includeTags(onlyTag));
    }
    return builder.build();
  }

  /** Listens to one launcher execution and builds the result entries. */
  private static final class Recorder implements TestExecutionListener {
    private final SourceMap sources;
    private final Sink sink;
    private final Map<String, Long> startNanos = new HashMap<>();
    private final Map<String, Map<String, Object>> entries = new LinkedHashMap<>();
    private final Map<String, Set<String>> tagsById = new HashMap<>();
    private TestPlan plan;

    Recorder(SourceMap sources, Sink sink) {
      this.sources = sources;
      this.sink = sink;
    }

    @Override
    public void testPlanExecutionStarted(TestPlan testPlan) {
      plan = testPlan;
    }

    @Override
    public void executionStarted(TestIdentifier id) {
      startNanos.put(id.getUniqueId(), System.nanoTime());
    }

    @Override
    public void executionSkipped(TestIdentifier id, String reason) {
      if (id.isTest()) {
        record(id, "skipped", null, reason);
        return;
      }
      for (TestIdentifier descendant : plan.getDescendants(id)) {
        if (descendant.isTest()) {
          record(descendant, "skipped", null, reason);
        }
      }
    }

    @Override
    public void executionFinished(TestIdentifier id, TestExecutionResult result) {
      Throwable failure = result.getThrowable().orElse(null);
      if (id.isTest()) {
        record(id, status(result), failure, null);
      } else if (result.getStatus() == TestExecutionResult.Status.FAILED) {
        recordContainerFailure(id, failure);
      }
    }

    List<Map<String, Object>> entries() {
      return new ArrayList<>(entries.values());
    }

    boolean hasTagged(String tag) {
      return tagsById.values().stream().anyMatch(tags -> tags.contains(tag));
    }

    void absorbRepeat(Recorder again) {
      for (Map.Entry<String, Map<String, Object>> entry : again.entries.entrySet()) {
        Map<String, Object> mine = entries.get(entry.getKey());
        Object status = entry.getValue().get("status");
        if (mine == null || !("passed".equals(status) || "failed".equals(status))) {
          continue;
        }
        mine.put("runs", (Integer) mine.get("runs") + 1);
        if ("passed".equals(status)) {
          mine.put("passedRuns", (Integer) mine.get("passedRuns") + 1);
        } else if ("passed".equals(mine.get("status"))) {
          copyFailure(entry.getValue(), mine);
        }
      }
    }

    void settleRepeated(String tag) {
      for (Map.Entry<String, Map<String, Object>> entry : entries.entrySet()) {
        Set<String> tags = tagsById.getOrDefault(entry.getKey(), Set.of());
        Map<String, Object> e = entry.getValue();
        if (tags.contains(tag) && !"skipped".equals(e.get("status"))) {
          boolean allPassed = e.get("runs").equals(e.get("passedRuns"));
          e.put("status", allPassed ? "passed" : "failed");
        }
      }
    }

    private static void copyFailure(Map<String, Object> from, Map<String, Object> to) {
      for (String key : FAILURE_KEYS) {
        if (from.containsKey(key)) {
          to.put(key, from.get(key));
        } else {
          to.remove(key);
        }
      }
      to.put("status", "failed");
    }

    private void record(TestIdentifier id, String status, Throwable failure, String reason) {
      put(id, entry(id, status, failure, reason));
    }

    private void recordContainerFailure(TestIdentifier id, Throwable failure) {
      Map<String, Object> e = entry(id, "failed", failure, null);
      e.put("displayName", id.getDisplayName() + " could not run");
      if (e.get("role") == null) {
        e.put("role", "test");
      }
      put(id, e);
    }

    private void put(TestIdentifier id, Map<String, Object> entry) {
      entries.put(id.getUniqueId(), entry);
      tagsById.put(
          id.getUniqueId(),
          id.getTags().stream().map(TestTag::getName).collect(Collectors.toSet()));
      if (sink != null) {
        sink.accept(entry);
      }
    }

    private Map<String, Object> entry(
        TestIdentifier id, String status, Throwable failure, String reason) {
      String className = className(id);
      Map<String, Object> e = new LinkedHashMap<>();
      e.put("id", id.getUniqueId());
      e.put("className", className);
      e.put("classDisplayName", classDisplayName(id));
      e.put("methodName", methodName(id));
      e.put("displayName", displayName(id));
      e.put("role", sources.roleOf(className));
      e.put("status", status);
      e.put("message", failure != null ? messageOf(failure) : reason);
      putExpectedActual(e, failure);
      e.put("exceptionClass", failure == null ? null : failure.getClass().getName());
      e.put("location", sources.location(failure));
      e.put("stackTrace", sources.trimmedTrace(failure));
      e.put("durationMs", elapsedMs(id));
      e.put("runs", "skipped".equals(status) ? 0 : 1);
      e.put("passedRuns", "passed".equals(status) ? 1 : 0);
      return e;
    }

    private static void putExpectedActual(Map<String, Object> e, Throwable failure) {
      if (failure instanceof AssertionFailedError assertion) {
        if (assertion.isExpectedDefined()) {
          e.put("expected", assertion.getExpected().getStringRepresentation());
        }
        if (assertion.isActualDefined()) {
          e.put("actual", assertion.getActual().getStringRepresentation());
        }
      }
    }

    private static String messageOf(Throwable failure) {
      String message = failure.getMessage();
      return message != null ? message : failure.getClass().getSimpleName();
    }

    private static String status(TestExecutionResult result) {
      return switch (result.getStatus()) {
        case SUCCESSFUL -> "passed";
        case ABORTED -> "aborted";
        case FAILED -> "failed";
      };
    }

    private long elapsedMs(TestIdentifier id) {
      Long start = startNanos.get(id.getUniqueId());
      return start == null ? 0 : (System.nanoTime() - start) / 1_000_000;
    }

    private String displayName(TestIdentifier id) {
      Optional<TestIdentifier> parent = plan.getParent(id);
      if (parent.isPresent() && source(parent.get()) instanceof MethodSource) {
        return parent.get().getDisplayName() + ": " + id.getDisplayName();
      }
      return id.getDisplayName();
    }

    private String className(TestIdentifier id) {
      for (TestIdentifier current = id; current != null; current = parentOf(current)) {
        TestSource source = source(current);
        if (source instanceof MethodSource method) {
          return method.getClassName();
        }
        if (source instanceof ClassSource type) {
          return type.getClassName();
        }
      }
      return null;
    }

    private String classDisplayName(TestIdentifier id) {
      for (TestIdentifier current = id; current != null; current = parentOf(current)) {
        if (source(current) instanceof ClassSource) {
          return current.getDisplayName();
        }
      }
      return null;
    }

    private String methodName(TestIdentifier id) {
      for (TestIdentifier current = id; current != null; current = parentOf(current)) {
        if (source(current) instanceof MethodSource method) {
          return method.getMethodName();
        }
      }
      return null;
    }

    private TestIdentifier parentOf(TestIdentifier id) {
      return plan.getParent(id).orElse(null);
    }

    private static TestSource source(TestIdentifier id) {
      return id.getSource().orElse(null);
    }
  }
}
