package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.ImportTree;
import com.sun.source.tree.Tree;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import javax.lang.model.element.Element;
import javax.lang.model.element.PackageElement;
import javax.lang.model.element.TypeElement;

/**
 * Decides how one file can name a type (simple name, or fully qualified when that would clash) and
 * collects the import statements that makes necessary, placed in sorted order.
 */
final class Imports {
  private final Session.Unit unit;
  private final Session session;
  private final String text;
  private final String eol;
  private final String pkg;
  private final Map<String, String> named = new HashMap<>();
  private final Set<String> starPackages = new HashSet<>();
  private final Set<String> staticNamed = new HashSet<>();
  private final Set<String> staticStar = new HashSet<>();
  private final Set<String> declaredHere = new HashSet<>();
  private final Map<String, String> added = new LinkedHashMap<>();
  private final Set<String> addedStatic = new LinkedHashSet<>();

  Imports(Session session, Session.Unit unit) {
    this.session = session;
    this.unit = unit;
    this.text = unit.text();
    this.eol = Lexer.lineSeparator(text);
    this.pkg = unit.packageName();
    for (ImportTree tree : unit.tree().getImports()) {
      String name = tree.getQualifiedIdentifier().toString();
      String simple = name.substring(name.lastIndexOf('.') + 1);
      String owner = name.lastIndexOf('.') < 0 ? "" : name.substring(0, name.lastIndexOf('.'));
      if (tree.isStatic()) {
        if (simple.equals("*")) {
          staticStar.add(owner);
        } else {
          staticNamed.add(name);
        }
      } else if (simple.equals("*")) {
        starPackages.add(owner);
      } else {
        named.put(simple, name);
      }
    }
    for (TypeElement type : session.workspaceTypes()) {
      if (type.getEnclosingElement() instanceof PackageElement p && p.getQualifiedName().contentEquals(pkg)) {
        declaredHere.add(type.getSimpleName().toString());
      }
    }
  }

  private Imports(Imports base) {
    this.session = base.session;
    this.unit = base.unit;
    this.text = base.text;
    this.eol = base.eol;
    this.pkg = base.pkg;
    this.named.putAll(base.named);
    this.starPackages.addAll(base.starPackages);
    this.staticNamed.addAll(base.staticNamed);
    this.staticStar.addAll(base.staticStar);
    this.declaredHere.addAll(base.declaredHere);
    this.added.putAll(base.added);
    this.addedStatic.addAll(base.addedStatic);
  }

  /** A copy that collects its own imports, so each suggestion carries only the import it needs. */
  Imports fork() {
    return new Imports(this);
  }

  /** How to write a top-level type in this file, importing it when that keeps the name simple. */
  String name(String qualified, String packageName) {
    String simple = qualified.substring(qualified.lastIndexOf('.') + 1);
    if (qualified.equals(named.get(simple)) || qualified.equals(added.get(simple))) {
      return simple;
    }
    if (named.containsKey(simple) || added.containsKey(simple)) {
      return qualified;
    }
    if (packageName.equals(pkg)) {
      return simple;
    }
    if (declaredHere.contains(simple)) {
      return qualified;
    }
    if (packageName.equals("java.lang") || starPackages.contains(packageName)) {
      return simple;
    }
    added.put(simple, qualified);
    return simple;
  }

  /** How to write any type element: nested types go through their outermost type. */
  String name(TypeElement type) {
    StringBuilder nested = new StringBuilder();
    TypeElement outer = type;
    while (outer.getEnclosingElement() instanceof TypeElement enclosing) {
      nested.insert(0, "." + outer.getSimpleName());
      outer = enclosing;
    }
    Element owner = outer.getEnclosingElement();
    if (!(owner instanceof PackageElement p)) {
      return Printer.nestedName(type);
    }
    return name(outer.getQualifiedName().toString(), p.getQualifiedName().toString()) + nested;
  }

  /** Whether {@code member} of {@code owner} can already be used without a qualifier. */
  boolean staticallyImported(String owner, String member) {
    return staticNamed.contains(owner + "." + member) || staticStar.contains(owner)
        || addedStatic.contains(owner + "." + member);
  }

  /** Adds {@code import static owner.member;} unless it is already in place. */
  void importStatic(String owner, String member) {
    if (!staticallyImported(owner, member)) {
      addedStatic.add(owner + "." + member);
    }
  }

  /** A printer that names types through this file's imports. */
  Printer printer() {
    return new Printer(this::name);
  }

  /** The import statements to insert, as edits at their sorted positions. */
  List<Edit> edits() {
    Map<String, List<String>> byPoint = new TreeMap<>();
    Map<String, Insert> points = new HashMap<>();
    for (String qualified : added.values()) {
      Insert insert = insertion(qualified, false);
      byPoint.computeIfAbsent(insert.key(), k -> new ArrayList<>()).add("import " + qualified + ";");
      points.put(insert.key(), insert);
    }
    for (String member : addedStatic) {
      Insert insert = insertion(member, true);
      byPoint.computeIfAbsent(insert.key(), k -> new ArrayList<>()).add("import static " + member + ";");
      points.put(insert.key(), insert);
    }
    List<Edit> edits = new ArrayList<>();
    for (Map.Entry<String, List<String>> entry : byPoint.entrySet()) {
      Insert insert = points.get(entry.getKey());
      List<String> lines = new ArrayList<>(entry.getValue());
      lines.sort(null);
      StringBuilder body = new StringBuilder(insert.prefix());
      for (String line : lines) {
        body.append(line).append(eol);
      }
      body.append(insert.suffix());
      edits.add(new Edit(unit.path(), insert.offset(), insert.offset(), body.toString()));
    }
    return edits;
  }

  boolean changed() {
    return !added.isEmpty() || !addedStatic.isEmpty();
  }

  private record Insert(int offset, String prefix, String suffix) {
    String key() {
      return String.format("%09d|%s|%s", offset, prefix, suffix);
    }
  }

  private Insert insertion(String name, boolean isStatic) {
    List<ImportTree> same = new ArrayList<>();
    List<ImportTree> other = new ArrayList<>();
    for (ImportTree tree : unit.tree().getImports()) {
      (tree.isStatic() == isStatic ? same : other).add(tree);
    }
    if (!same.isEmpty()) {
      for (ImportTree tree : same) {
        if (tree.getQualifiedIdentifier().toString().compareTo(name) > 0) {
          return new Insert(Lexer.lineStart(text, (int) start(tree)), "", "");
        }
      }
      return afterLine((int) end(same.get(same.size() - 1)), "", "");
    }
    if (!other.isEmpty()) {
      if (isStatic) {
        return new Insert(Lexer.lineStart(text, (int) start(other.get(0))), "", eol);
      }
      return afterLine((int) end(other.get(other.size() - 1)), eol, "");
    }
    if (unit.tree().getPackage() != null && end(unit.tree().getPackage()) >= 0) {
      Insert insert = afterLine((int) end(unit.tree().getPackage()), eol, "");
      boolean blankNext = insert.offset() >= text.length() || Lexer.blankLine(text, insert.offset());
      return blankNext ? insert : new Insert(insert.offset(), insert.prefix(), eol);
    }
    return new Insert(0, "", eol);
  }

  /** Just after the line break that ends the line holding {@code offset}. */
  private Insert afterLine(int offset, String prefix, String suffix) {
    int next = Lexer.nextLineStart(text, offset);
    boolean hasBreak = next > Lexer.lineEnd(text, offset);
    return new Insert(next, hasBreak ? prefix : eol + prefix, suffix);
  }

  private long start(Tree tree) {
    return session.start(unit, tree);
  }

  private long end(Tree tree) {
    return session.end(unit, tree);
  }
}
