package dev.blueprintlld.sandbox.analysis;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import javax.lang.model.element.Element;
import javax.lang.model.element.Modifier;
import javax.lang.model.element.PackageElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.Elements;
import javax.lang.model.util.Types;

/**
 * The JDK and JUnit types a learner may want to import, with what each one extends, so completion
 * can offer {@code ArrayList} with its import, and offer the implementations of {@code List} after
 * {@code List<String> names = new}. Desktop packages (where {@code java.awt.List} lives) stay out.
 */
final class TypeIndex {
  /** One importable top-level type. */
  record Entry(String simpleName, String qualifiedName, String packageName, String kind, boolean isAbstract,
      boolean deprecated, boolean testOnly, boolean generic, Set<String> supertypes, int rank) {

    boolean concreteClass() {
      return !isAbstract && (kind.equals("class") || kind.equals("record"));
    }

    boolean throwable() {
      return supertypes.contains("java.lang.Throwable");
    }

    boolean visibleIn(boolean testFile) {
      return testFile || !testOnly;
    }
  }

  private static final List<String> JDK_PACKAGES = List.of(
      "java.lang", "java.lang.annotation", "java.lang.ref", "java.lang.reflect",
      "java.io", "java.math", "java.net", "java.nio", "java.nio.charset", "java.nio.file", "java.nio.file.attribute",
      "java.security", "java.text",
      "java.time", "java.time.chrono", "java.time.format", "java.time.temporal", "java.time.zone",
      "java.util", "java.util.concurrent", "java.util.concurrent.atomic", "java.util.concurrent.locks",
      "java.util.function", "java.util.random", "java.util.regex", "java.util.stream", "java.util.zip",
      "java.util.logging");

  private static final List<String> TEST_PACKAGES = List.of(
      "org.junit.jupiter.api", "org.junit.jupiter.api.function",
      "org.junit.jupiter.params", "org.junit.jupiter.params.provider");

  /** The types learners reach for most, ranked first among equally good matches. */
  private static final Set<String> POPULAR = Set.of(
      "java.util.List", "java.util.ArrayList", "java.util.LinkedList", "java.util.Map", "java.util.HashMap",
      "java.util.LinkedHashMap", "java.util.TreeMap", "java.util.Set", "java.util.HashSet", "java.util.LinkedHashSet",
      "java.util.TreeSet", "java.util.Queue", "java.util.Deque", "java.util.ArrayDeque", "java.util.PriorityQueue",
      "java.util.Optional", "java.util.Objects", "java.util.Arrays", "java.util.Collections", "java.util.Iterator",
      "java.util.Comparator", "java.util.Collection", "java.util.Random", "java.util.UUID", "java.util.Scanner",
      "java.util.EnumMap", "java.util.EnumSet", "java.util.NavigableMap", "java.util.SortedMap",
      "java.util.NoSuchElementException", "java.util.StringJoiner",
      "java.util.function.Function", "java.util.function.BiFunction", "java.util.function.Supplier",
      "java.util.function.Consumer", "java.util.function.BiConsumer", "java.util.function.Predicate",
      "java.util.function.UnaryOperator", "java.util.function.BinaryOperator",
      "java.util.stream.Stream", "java.util.stream.Collectors", "java.util.stream.IntStream",
      "java.util.concurrent.ConcurrentHashMap", "java.util.concurrent.ConcurrentMap",
      "java.util.concurrent.ExecutorService", "java.util.concurrent.Executors", "java.util.concurrent.Future",
      "java.util.concurrent.CompletableFuture", "java.util.concurrent.CountDownLatch", "java.util.concurrent.TimeUnit",
      "java.util.concurrent.Callable", "java.util.concurrent.BlockingQueue", "java.util.concurrent.LinkedBlockingQueue",
      "java.util.concurrent.ArrayBlockingQueue", "java.util.concurrent.CopyOnWriteArrayList",
      "java.util.concurrent.Semaphore", "java.util.concurrent.ScheduledExecutorService",
      "java.util.concurrent.ThreadLocalRandom", "java.util.concurrent.CyclicBarrier",
      "java.util.concurrent.atomic.AtomicInteger", "java.util.concurrent.atomic.AtomicLong",
      "java.util.concurrent.atomic.AtomicBoolean", "java.util.concurrent.atomic.AtomicReference",
      "java.util.concurrent.locks.ReentrantLock", "java.util.concurrent.locks.ReentrantReadWriteLock",
      "java.util.concurrent.locks.ReadWriteLock", "java.util.concurrent.locks.Lock",
      "java.util.concurrent.locks.Condition",
      "java.time.Instant", "java.time.Duration", "java.time.LocalDate", "java.time.LocalDateTime",
      "java.time.LocalTime", "java.time.Clock", "java.time.ZoneId", "java.time.temporal.ChronoUnit",
      "java.time.format.DateTimeFormatter",
      "java.math.BigDecimal", "java.math.BigInteger", "java.math.RoundingMode",
      "java.io.IOException", "java.io.UncheckedIOException",
      "java.nio.file.Files", "java.nio.file.Path", "java.nio.charset.StandardCharsets",
      "java.util.regex.Pattern", "java.util.regex.Matcher",
      "org.junit.jupiter.api.Test", "org.junit.jupiter.api.DisplayName", "org.junit.jupiter.api.BeforeEach",
      "org.junit.jupiter.api.AfterEach", "org.junit.jupiter.api.BeforeAll", "org.junit.jupiter.api.AfterAll",
      "org.junit.jupiter.api.Nested", "org.junit.jupiter.api.Disabled", "org.junit.jupiter.api.Tag",
      "org.junit.jupiter.api.Timeout", "org.junit.jupiter.api.RepeatedTest", "org.junit.jupiter.api.Assertions",
      "org.junit.jupiter.params.ParameterizedTest", "org.junit.jupiter.params.provider.ValueSource",
      "org.junit.jupiter.params.provider.CsvSource", "org.junit.jupiter.params.provider.MethodSource");

  private final List<Entry> entries;
  private final Map<String, List<Entry>> bySimpleName = new HashMap<>();
  private final Set<String> packages = new TreeSet<>();

  private TypeIndex(List<Entry> entries) {
    this.entries = List.copyOf(entries);
    for (Entry entry : entries) {
      bySimpleName.computeIfAbsent(entry.simpleName(), k -> new ArrayList<>()).add(entry);
      String pkg = entry.packageName();
      while (!pkg.isEmpty()) {
        packages.add(pkg);
        int dot = pkg.lastIndexOf('.');
        pkg = dot < 0 ? "" : pkg.substring(0, dot);
      }
    }
    bySimpleName.values().forEach(list -> list.sort((a, b) -> Integer.compare(a.rank(), b.rank())));
  }

  /** Reads the packages above from the model session's JDK (and the JUnit jars on its classpath). */
  static TypeIndex build(Session model) {
    List<Entry> entries = new ArrayList<>();
    for (String name : JDK_PACKAGES) {
      addPackage(model, name, false, entries);
    }
    for (String name : TEST_PACKAGES) {
      addPackage(model, name, true, entries);
    }
    return new TypeIndex(entries);
  }

  private static void addPackage(Session model, String name, boolean testOnly, List<Entry> entries) {
    PackageElement pkg;
    try {
      pkg = model.elements.getPackageElement(name);
    } catch (RuntimeException e) {
      return;
    }
    if (pkg == null) {
      return;
    }
    List<? extends Element> members;
    try {
      members = pkg.getEnclosedElements();
    } catch (RuntimeException e) {
      return;
    }
    for (Element member : members) {
      try {
        if (member instanceof TypeElement type && type.getModifiers().contains(Modifier.PUBLIC)) {
          entries.add(entry(type, name, testOnly, model.elements, model.types));
        }
      } catch (RuntimeException e) {
        // A class whose dependencies can't be read (CompletionFailure) is simply left out.
      }
    }
  }

  private static Entry entry(TypeElement type, String pkg, boolean testOnly, Elements elements, Types types) {
    Set<String> supertypes = new HashSet<>();
    Deque<TypeMirror> work = new ArrayDeque<>(types.directSupertypes(type.asType()));
    while (!work.isEmpty()) {
      TypeMirror next = work.pop();
      if (types.asElement(next) instanceof TypeElement superType
          && supertypes.add(superType.getQualifiedName().toString())) {
        work.addAll(types.directSupertypes(next));
      }
    }
    String kind = switch (type.getKind()) {
      case INTERFACE -> "interface";
      case ENUM -> "enum";
      case RECORD -> "record";
      case ANNOTATION_TYPE -> "annotation";
      default -> "class";
    };
    String qualified = type.getQualifiedName().toString();
    boolean deprecated = elements.isDeprecated(type);
    int rank = POPULAR.contains(qualified) ? 0 : packageRank(pkg, testOnly);
    return new Entry(type.getSimpleName().toString(), qualified, pkg, kind,
        type.getModifiers().contains(Modifier.ABSTRACT) || kind.equals("interface") || kind.equals("annotation"),
        deprecated, testOnly, !type.getTypeParameters().isEmpty(), Collections.unmodifiableSet(supertypes),
        rank + (deprecated ? 20 : 0));
  }

  private static int packageRank(String pkg, boolean testOnly) {
    if (testOnly) {
      return 3;
    }
    return switch (pkg) {
      case "java.lang" -> 1;
      case "java.util" -> 2;
      case "java.util.function", "java.util.stream" -> 3;
      case "java.util.concurrent", "java.util.concurrent.atomic", "java.util.concurrent.locks", "java.time" -> 4;
      case "java.io", "java.nio.file", "java.math" -> 5;
      default -> 6;
    };
  }

  List<Entry> entries() {
    return entries;
  }

  /** Types with exactly this simple name, most likely first. */
  List<Entry> named(String simpleName, boolean testFile) {
    List<Entry> result = new ArrayList<>();
    for (Entry entry : bySimpleName.getOrDefault(simpleName, List.of())) {
      if (entry.visibleIn(testFile)) {
        result.add(entry);
      }
    }
    return result;
  }

  /** Every package that holds an indexed type, with their parent packages. */
  Set<String> packages() {
    return packages;
  }

  /** The indexed types of one package. */
  List<Entry> inPackage(String pkg, boolean testFile) {
    List<Entry> result = new ArrayList<>();
    for (Entry entry : entries) {
      if (entry.packageName().equals(pkg) && entry.visibleIn(testFile)) {
        result.add(entry);
      }
    }
    return result;
  }
}
