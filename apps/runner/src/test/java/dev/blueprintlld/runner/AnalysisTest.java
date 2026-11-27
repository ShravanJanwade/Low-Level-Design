package dev.blueprintlld.runner;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import dev.blueprintlld.sandbox.analysis.Analysis;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Java code intelligence: completion, hints, hovers, errors, fixes and navigation")
class AnalysisTest {
  private static Analysis analysis;

  @BeforeAll
  static void start() {
    analysis = new Analysis(System.getProperty("runner.sandboxClasspath", System.getProperty("java.class.path")));
  }

  @AfterAll
  static void stop() {
    analysis.close();
  }

  /** A file whose text marks the cursor with a pipe, which is removed before sending. */
  private record Cursor(String path, String source, int offset) {}

  private static Cursor cursor(String path, String marked) {
    int at = marked.indexOf('|');
    return new Cursor(path, marked.substring(0, at) + marked.substring(at + 1), at);
  }

  private static Map<String, Object> file(String path, String source, String role) {
    Map<String, Object> file = new LinkedHashMap<>();
    file.put("path", path);
    file.put("source", source);
    file.put("role", role);
    return file;
  }

  @SafeVarargs
  private static Map<String, Object> request(String op, Cursor cursor, Map<String, Object>... others) {
    Map<String, Object> request = new LinkedHashMap<>();
    request.put("op", op);
    request.put("release", 17L);
    List<Object> files = new ArrayList<>();
    files.add(file(cursor.path(), cursor.source(), cursor.path().endsWith("Test.java") ? "test" : "main"));
    for (Map<String, Object> other : others) {
      files.add(other);
    }
    request.put("files", files);
    request.put("path", cursor.path());
    request.put("offset", (long) cursor.offset());
    return request;
  }

  @SuppressWarnings("unchecked")
  private static List<Map<String, Object>> items(Map<String, Object> response) {
    assertEquals("ok", response.get("status"), () -> String.valueOf(response));
    return (List<Map<String, Object>>) response.get("items");
  }

  private static Map<String, Object> item(List<Map<String, Object>> items, String label) {
    return items.stream().filter(i -> label.equals(i.get("label"))).findFirst()
        .orElseThrow(() -> new AssertionError("No item " + label + " in " + labels(items)));
  }

  private static String labels(List<Map<String, Object>> items) {
    return items.stream().map(i -> String.valueOf(i.get("label"))).collect(Collectors.joining(", "));
  }

  @SafeVarargs
  private static Map<String, Object> complete(Cursor cursor, Map<String, Object>... others) {
    return analysis.handle(request("complete", cursor, others));
  }

  private static final String MAIN = "package shop;\n\nimport java.util.List;\n\npublic class Cart {\n%s\n}\n";

  @Test
  @DisplayName("lists a List<String>'s methods after a dot, with generics filled in")
  void members() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    void f(List<String> names) {\n        names.|\n        int x = 1;\n    }"));
    List<Map<String, Object>> items = items(complete(c));
    Map<String, Object> add = items.stream().filter(i -> "add".equals(i.get("label"))
        && "(String e)".equals(i.get("labelDetail"))).findFirst().orElseThrow(() -> new AssertionError(labels(items)));
    assertEquals("boolean", add.get("description"));
    assertEquals("add($0)", add.get("insertText"));
    assertEquals("size()", item(items, "size").get("insertText"));
    assertNotNull(item(items, "stream").get("docKey"));
  }

  @Test
  @DisplayName("completes a lambda parameter and a multi-line stream chain")
  void lambdasAndChains() {
    Cursor lambda = cursor("shop/Cart.java", MAIN.formatted(
        "    int f(List<String> names) {\n        return names.stream().mapToInt(n -> n.|).sum();\n    }"));
    item(items(complete(lambda)), "length");
    Cursor chain = cursor("shop/Cart.java", MAIN.formatted(
        "    void f(List<String> names) {\n        names.stream()\n            .filter(n -> !n.isEmpty())\n            .|\n    }"));
    item(items(complete(chain)), "map");
  }

  @Test
  @DisplayName("offers locals, fields and importable types, each type with its import")
  void identifiers() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted(
        "    private int total;\n    void f(int quantity) {\n        String label = \"x\";\n        Arr|\n    }"));
    List<Map<String, Object>> items = items(complete(c));
    Map<String, Object> arrayList = item(items, "ArrayList");
    assertTrue(String.valueOf(arrayList.get("edits")).contains("import java.util.ArrayList;"), String.valueOf(arrayList));
    Cursor blank = cursor("shop/Cart.java", MAIN.formatted(
        "    private int total;\n    void f(int quantity) {\n        String label = \"x\";\n        |\n    }"));
    List<Map<String, Object>> all = items(complete(blank));
    item(all, "quantity");
    item(all, "label");
    item(all, "total");
    item(all, "return");
  }

  @Test
  @DisplayName("completes after a dot even when the next line starts a declaration")
  void halfTypedLines() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted(
        "    void f(List<String> names) {\n        names.|\n        String first = \"a\";\n    }"));
    item(items(complete(c)), "isEmpty");
    Cursor inString = cursor("shop/Cart.java", MAIN.formatted("    String f() {\n        return \"names.|\";\n    }"));
    assertTrue(items(complete(inString)).isEmpty());
    Cursor self = cursor("shop/Cart.java", MAIN.formatted("    private int total;\n    void f() {\n        this.|\n    }"));
    item(items(complete(self)), "total");
  }

  @Test
  @DisplayName("completes enum constants in a case label, annotations and type arguments")
  void labelsAnnotationsAndTypeArguments() {
    Map<String, Object> size = file("shop/Size.java", "package shop;\n\npublic enum Size { SMALL, LARGE }\n", "main");
    Cursor label = cursor("shop/Cart.java", MAIN.formatted(
        "    int f(Size size) {\n        switch (size) {\n            case |\n        }\n        return 0;\n    }"));
    List<Map<String, Object>> labels = items(complete(label, size));
    item(labels, "SMALL");
    item(labels, "LARGE");

    Cursor annotation = cursor("shop/CartTest.java", "package shop;\n\nclass CartTest {\n    @Disp|\n    void adds() {\n    }\n}\n");
    Map<String, Object> displayName = item(items(complete(annotation)), "DisplayName");
    assertEquals("DisplayName(\"$0\")", displayName.get("insertText"));

    Cursor typeArgument = cursor("shop/Cart.java", MAIN.formatted("    void f() {\n        List<Str|\n    }"));
    item(items(complete(typeArgument)), "String");
  }

  @Test
  @DisplayName("writes an anonymous class for an interface after new")
  void anonymousClasses() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    void f() {\n        Runnable task = new |\n    }"));
    Map<String, Object> runnable = item(items(complete(c)), "Runnable");
    assertTrue(String.valueOf(runnable.get("insertText")).startsWith("Runnable() {"), String.valueOf(runnable));
  }

  @Test
  @DisplayName("answers a completion quickly once warm")
  void speed() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    void f(List<String> names) {\n        names.|\n    }"));
    complete(c);
    long started = System.nanoTime();
    int rounds = 10;
    for (int i = 0; i < rounds; i++) {
      items(complete(c));
    }
    long average = (System.nanoTime() - started) / rounds / 1_000_000;
    System.out.println("Average completion time: " + average + " ms");
    assertTrue(average < 1500, "Completion took " + average + " ms on average");
  }

  @Test
  @DisplayName("suggests implementations of the declared type after new")
  void constructorsForExpectedType() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    void f() {\n        List<String> names = new |\n    }"));
    List<Map<String, Object>> items = items(complete(c));
    Map<String, Object> arrayList = item(items, "ArrayList");
    assertEquals("ArrayList<>($0)", arrayList.get("insertText"));
    assertTrue(String.valueOf(arrayList.get("sortText")).startsWith("03"), String.valueOf(arrayList));
  }

  @Test
  @DisplayName("lists static members after a class name")
  void staticMembers() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    int f(int a, int b) {\n        return Math.|\n    }"));
    List<Map<String, Object>> items = items(complete(c));
    item(items, "max");
    item(items, "PI");
  }

  @Test
  @DisplayName("offers override stubs in a class body, with the JDK's parameter names")
  void overrides() {
    Cursor c = cursor("shop/Item.java",
        "package shop;\n\npublic class Item implements Comparable<Item> {\n    compa|\n}\n");
    Map<String, Object> compareTo = item(items(complete(c)), "compareTo");
    String insert = String.valueOf(compareTo.get("insertText"));
    assertTrue(insert.contains("public int compareTo(Item o)"), insert);
    assertTrue(insert.contains("@Override"), insert);
  }

  @Test
  @DisplayName("completes packages and types in an import")
  void imports() {
    Cursor c = cursor("shop/Cart.java", "package shop;\n\nimport java.util.|\n\npublic class Cart {\n}\n");
    List<Map<String, Object>> items = items(complete(c));
    item(items, "List");
    item(items, "concurrent");
  }

  @Test
  @DisplayName("offers JUnit assertions with their static import in a test file")
  void junitAssertions() {
    Cursor c = cursor("shop/CartTest.java", "package shop;\n\nimport org.junit.jupiter.api.Test;\n\nclass CartTest {\n"
        + "    @Test\n    void adds() {\n        assertEq|\n    }\n}\n");
    Map<String, Object> assertEquals = item(items(complete(c)), "assertEquals");
    assertTrue(String.valueOf(assertEquals.get("edits")).contains("import static org.junit.jupiter.api.Assertions.assertEquals;"));
  }

  @Test
  @DisplayName("shows parameter hints with the active argument")
  @SuppressWarnings("unchecked")
  void signatureHelp() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    void f(List<String> names) {\n        names.add(0, |);\n    }"));
    Map<String, Object> response = analysis.handle(request("signature", c));
    List<Map<String, Object>> signatures = (List<Map<String, Object>>) response.get("signatures");
    assertFalse(signatures.isEmpty(), String.valueOf(response));
    Map<String, Object> active = signatures.get(((Number) response.get("activeSignature")).intValue());
    assertEquals("void add(int index, String element)", active.get("label"));
    assertEquals(1, ((Number) response.get("activeParameter")).intValue());
  }

  @Test
  @DisplayName("hovers with the declaration and the JDK's Javadoc")
  @SuppressWarnings("unchecked")
  void hover() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    int f(List<String> names) {\n        return names.si|ze();\n    }"));
    Map<String, Object> response = analysis.handle(request("hover", c));
    List<String> contents = (List<String>) response.get("contents");
    assertTrue(contents.get(0).contains("int List.size()"), String.valueOf(contents));
    assertTrue(String.join("\n", contents).toLowerCase().contains("number of elements"), String.valueOf(contents));
  }

  @Test
  @DisplayName("reports javac errors live, and unused imports as hints")
  @SuppressWarnings("unchecked")
  void diagnostics() {
    Cursor c = cursor("shop/Cart.java", "package shop;\n\nimport java.util.Map;\n\npublic class Cart {\n"
        + "    int f() {\n        return totl|;\n    }\n}\n");
    Map<String, Object> response = analysis.handle(request("diagnostics", c));
    List<Map<String, Object>> problems = (List<Map<String, Object>>) response.get("diagnostics");
    assertTrue(problems.stream().anyMatch(p -> "error".equals(p.get("severity"))
        && String.valueOf(p.get("message")).contains("cannot find symbol")), String.valueOf(problems));
    assertTrue(problems.stream().anyMatch(p -> "unused.import".equals(p.get("code"))), String.valueOf(problems));
  }

  @Test
  @DisplayName("fixes a missing import and implements missing methods")
  @SuppressWarnings("unchecked")
  void quickFixes() {
    Cursor c = cursor("shop/Cart.java", "package shop;\n\npublic class Cart {\n    private Li|st<String> items;\n}\n");
    Map<String, Object> response = analysis.handle(request("actions", c));
    List<Map<String, Object>> actions = (List<Map<String, Object>>) response.get("actions");
    assertTrue(actions.stream().anyMatch(a -> "Import java.util.List".equals(a.get("title"))), String.valueOf(actions));

    Cursor shape = cursor("shop/Square.java", "package shop;\n\npublic class Sq|uare implements Runnable {\n}\n");
    List<Map<String, Object>> fixes = (List<Map<String, Object>>) analysis.handle(request("actions", shape)).get("actions");
    Map<String, Object> implement = fixes.stream().filter(a -> "Implement run()".equals(a.get("title"))).findFirst()
        .orElseThrow(() -> new AssertionError(String.valueOf(fixes)));
    assertTrue(String.valueOf(implement.get("edits")).contains("public void run() {"), String.valueOf(implement));
  }

  @Test
  @DisplayName("generates a constructor, accessors, toString, equals and hashCode")
  @SuppressWarnings("unchecked")
  void generators() {
    Cursor c = cursor("shop/Money.java", "package shop;\n\npublic class Money {\n    private final String currency;\n"
        + "    private long cents;\n|\n}\n");
    List<Map<String, Object>> actions = (List<Map<String, Object>>) analysis.handle(request("actions", c)).get("actions");
    String titles = actions.stream().map(a -> String.valueOf(a.get("title"))).collect(Collectors.joining(", "));
    for (String title : List.of("Generate a constructor for the final fields", "Generate getters", "Generate getters and setters",
        "Generate toString()", "Generate equals() and hashCode()")) {
      assertTrue(titles.contains(title), titles);
    }
    Map<String, Object> equals = actions.stream().filter(a -> "Generate equals() and hashCode()".equals(a.get("title")))
        .findFirst().orElseThrow();
    String edits = String.valueOf(equals.get("edits"));
    assertTrue(edits.contains("other instanceof Money that"), edits);
    assertTrue(edits.contains("import java.util.Objects;"), edits);
  }

  @Test
  @DisplayName("renames a method in every file and refuses to rename a JDK override")
  @SuppressWarnings("unchecked")
  void rename() {
    Map<String, Object> other = file("shop/Till.java", "package shop;\n\nclass Till {\n    long ring(Cart cart) {\n"
        + "        return cart.total();\n    }\n}\n", "main");
    Cursor c = cursor("shop/Cart.java", "package shop;\n\npublic class Cart {\n    long tot|al() {\n        return 0;\n    }\n"
        + "    @Override\n    public String toString() {\n        return \"Cart\";\n    }\n}\n");
    Map<String, Object> request = request("rename", c, other);
    request.put("newName", "sum");
    Map<String, Object> response = analysis.handle(request);
    List<Map<String, Object>> edits = (List<Map<String, Object>>) response.get("edits");
    assertEquals(2, edits.size(), String.valueOf(response));
    assertTrue(edits.stream().anyMatch(e -> "shop/Till.java".equals(e.get("path"))));

    int at = c.source().indexOf("toString") + 3;
    Map<String, Object> refuse = request("rename", new Cursor(c.path(), c.source(), at), other);
    refuse.put("newName", "describe");
    Map<String, Object> refused = analysis.handle(refuse);
    assertEquals("rejected", refused.get("status"), String.valueOf(refused));
  }

  @Test
  @DisplayName("jumps to a declaration in another file")
  @SuppressWarnings("unchecked")
  void definition() {
    Map<String, Object> other = file("shop/Till.java", "package shop;\n\nclass Till {\n    long ring() {\n        return 1;\n    }\n}\n",
        "main");
    Cursor c = cursor("shop/Cart.java", "package shop;\n\npublic class Cart {\n    long f(Till till) {\n        return till.ri|ng();\n    }\n}\n");
    Map<String, Object> response = analysis.handle(request("definition", c, other));
    List<Map<String, Object>> locations = (List<Map<String, Object>>) response.get("locations");
    assertEquals(1, locations.size(), String.valueOf(response));
    assertEquals("shop/Till.java", locations.get(0).get("path"));
  }

  @Test
  @DisplayName("outlines a file's types and members")
  @SuppressWarnings("unchecked")
  void symbols() {
    Cursor c = cursor("shop/Cart.java", MAIN.formatted("    private int total;\n    int total() {\n        return total;\n    }|"));
    Map<String, Object> response = analysis.handle(request("symbols", c));
    List<Map<String, Object>> symbols = (List<Map<String, Object>>) response.get("symbols");
    assertEquals("Cart", symbols.get(0).get("name"));
    List<Map<String, Object>> children = (List<Map<String, Object>>) symbols.get(0).get("children");
    assertEquals(2, children.size(), String.valueOf(children));
  }
}
