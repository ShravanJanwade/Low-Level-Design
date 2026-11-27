package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.Tree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.TreePath;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.lang.model.element.Modifier;

/** The file's structure (types and their members) for the outline, Go to Symbol and sticky scroll. */
final class Outline {
  private Outline() {}

  /** The {@code symbols} response for one file; it needs a parse, not a full analysis. */
  static Map<String, Object> symbols(Env env, List<SourceFile> files, int release, String path) {
    Session session = env.session(files, release);
    Session.Unit unit = session.unit(path);
    List<Map<String, Object>> symbols = new ArrayList<>();
    for (Tree decl : unit.tree().getTypeDecls()) {
      if (decl instanceof ClassTree) {
        Map<String, Object> symbol = symbol(session, unit, new TreePath(new TreePath(unit.tree()), decl));
        if (symbol != null) {
          symbols.add(symbol);
        }
      }
    }
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    response.put("symbols", symbols);
    return response;
  }

  private static Map<String, Object> symbol(Session session, Session.Unit unit, TreePath path) {
    Tree tree = path.getLeaf();
    long start = session.start(unit, tree);
    long end = session.end(unit, tree);
    int[] name = session.nameRange(unit, path);
    if (start < 0 || end < 0 || name == null) {
      return null;
    }
    Map<String, Object> symbol = new LinkedHashMap<>();
    symbol.put("name", Session.declaredName(path));
    symbol.put("start", start);
    symbol.put("end", end);
    symbol.put("nameStart", name[0]);
    symbol.put("nameEnd", name[1]);
    if (tree instanceof ClassTree c) {
      symbol.put("kind", switch (c.getKind()) {
        case INTERFACE, ANNOTATION_TYPE -> "interface";
        case ENUM -> "enum";
        case RECORD -> "record";
        default -> "class";
      });
      List<Map<String, Object>> children = new ArrayList<>();
      for (Tree member : c.getMembers()) {
        if (member instanceof ClassTree || member instanceof MethodTree || member instanceof VariableTree) {
          Map<String, Object> child = symbol(session, unit, new TreePath(path, member));
          if (child != null) {
            children.add(child);
          }
        }
      }
      symbol.put("children", children);
    } else if (tree instanceof MethodTree m) {
      boolean constructor = m.getName().contentEquals("<init>");
      symbol.put("kind", constructor ? "constructor" : "method");
      List<String> params = new ArrayList<>();
      m.getParameters().forEach(p -> params.add(p.getType() == null ? "var" : p.getType().toString()));
      symbol.put("detail", "(" + String.join(", ", params) + ")"
          + (constructor || m.getReturnType() == null ? "" : ": " + m.getReturnType()));
      symbol.put("children", List.of());
    } else if (tree instanceof VariableTree v) {
      boolean constant = v.getModifiers().getFlags().contains(Modifier.STATIC) && v.getModifiers().getFlags().contains(Modifier.FINAL);
      boolean enumConstant = v.getType() != null && session.start(unit, v.getType()) < 0;
      symbol.put("kind", enumConstant ? "enumMember" : constant ? "constant" : "field");
      if (v.getType() != null && !enumConstant) {
        symbol.put("detail", v.getType().toString());
      }
      symbol.put("children", List.of());
    }
    return symbol;
  }
}
