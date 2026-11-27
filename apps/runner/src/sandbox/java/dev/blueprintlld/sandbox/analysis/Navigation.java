package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.ClassTree;
import com.sun.source.tree.IdentifierTree;
import com.sun.source.tree.MemberReferenceTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.MethodTree;
import com.sun.source.tree.TypeParameterTree;
import com.sun.source.tree.VariableTree;
import com.sun.source.util.TreePath;
import com.sun.source.util.TreePathScanner;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.PackageElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.util.ElementFilter;

/** Go to definition, find references and rename, across every file of the workspace. */
final class Navigation {
  private Navigation() {}

  /** One place a symbol's name appears. */
  record Occurrence(String path, int start, int end, boolean declaration) {
    Map<String, Object> json() {
      Map<String, Object> json = new LinkedHashMap<>();
      json.put("path", path);
      json.put("start", start);
      json.put("end", end);
      return json;
    }
  }

  /** The {@code definition} response: where the symbol under the cursor is declared. */
  static Map<String, Object> definition(Env env, List<SourceFile> files, int release, String path, int offset) {
    Session session = env.session(files, release).analyze();
    Target target = Target.at(session, session.unit(path), offset);
    List<Map<String, Object>> locations = new ArrayList<>();
    if (target != null) {
      Element element = target.element();
      TreePath declaration = session.declaration(element);
      if (declaration == null && element.getKind() == ElementKind.CONSTRUCTOR) {
        declaration = session.declaration(element.getEnclosingElement());
      }
      if (declaration != null) {
        Session.Unit unit = session.unitOf(declaration.getCompilationUnit());
        int[] range = session.nameRange(unit, declaration);
        if (range != null) {
          locations.add(new Occurrence(unit.path(), range[0], range[1], true).json());
        }
      }
    }
    Map<String, Object> response = ok();
    response.put("locations", locations);
    TypeElement owner = target == null || !locations.isEmpty() ? null : owningType(target.element());
    if (owner != null) {
      response.put("library", owner.getQualifiedName().toString());
    }
    return response;
  }

  /** The {@code references} response: every use of the symbol, its declaration included. */
  static Map<String, Object> references(Env env, List<SourceFile> files, int release, String path, int offset) {
    Session session = env.session(files, release).analyze();
    Target target = Target.at(session, session.unit(path), offset);
    List<Map<String, Object>> locations = new ArrayList<>();
    if (target != null) {
      for (Occurrence occurrence : occurrences(session, targets(session, target.element(), false))) {
        locations.add(occurrence.json());
      }
    }
    Map<String, Object> response = ok();
    response.put("locations", locations);
    return response;
  }

  /** The {@code renameTarget} response: the name that would be renamed, or why it can't be. */
  static Map<String, Object> renameTarget(Env env, List<SourceFile> files, int release, String path, int offset) {
    Session session = env.session(files, release).analyze();
    Target target = Target.at(session, session.unit(path), offset);
    String problem = problem(session, target);
    if (problem != null) {
      return rejected(problem);
    }
    Map<String, Object> response = ok();
    response.put("start", target.start());
    response.put("end", target.end());
    response.put("text", target.unit().text().substring(target.start(), target.end()));
    return response;
  }

  /** The {@code rename} response: the edits in every file, and a file rename for a public class. */
  static Map<String, Object> rename(Env env, List<SourceFile> files, int release, String path, int offset, String newName) {
    Session session = env.session(files, release).analyze();
    Target target = Target.at(session, session.unit(path), offset);
    String problem = problem(session, target);
    if (problem != null) {
      return rejected(problem);
    }
    if (newName == null || !SourceVersion.isIdentifier(newName) || SourceVersion.isKeyword(newName)) {
      return rejected("\"" + newName + "\" isn't a valid Java name. Use letters, digits, _ or $, starting with a letter.");
    }
    Set<Element> targets = targets(session, target.element(), true);
    for (Element element : targets) {
      if (element instanceof ExecutableElement method && method.getKind() == ElementKind.METHOD) {
        String jdk = overriddenOutsideWorkspace(session, method);
        if (jdk != null) {
          return rejected(method.getSimpleName() + "() overrides " + jdk + ", which isn't part of your code, so its name"
              + " can't change.");
        }
      }
    }
    List<Occurrence> occurrences = occurrences(session, targets);
    for (Occurrence occurrence : occurrences) {
      if (session.unit(occurrence.path()).readOnly()) {
        String file = occurrence.path().substring(occurrence.path().lastIndexOf('/') + 1);
        return rejected(file + " uses this name and is read-only, so renaming it would break that file.");
      }
    }
    List<Map<String, Object>> edits = new ArrayList<>();
    for (Occurrence occurrence : occurrences) {
      edits.add(new Edit(occurrence.path(), occurrence.start(), occurrence.end(), newName).json());
    }
    Map<String, Object> response = ok();
    response.put("edits", edits);
    Element renamed = target.element().getKind() == ElementKind.CONSTRUCTOR
        ? target.element().getEnclosingElement() : target.element();
    if (renamed instanceof TypeElement type && type.getEnclosingElement() instanceof PackageElement) {
      TreePath declaration = session.declaration(type);
      Session.Unit unit = declaration == null ? null : session.unitOf(declaration.getCompilationUnit());
      String fileName = type.getSimpleName() + ".java";
      if (unit != null && (unit.path().equals(fileName) || unit.path().endsWith("/" + fileName))) {
        String folder = unit.path().contains("/") ? unit.path().substring(0, unit.path().lastIndexOf('/') + 1) : "";
        Map<String, Object> file = new LinkedHashMap<>();
        file.put("from", unit.path());
        file.put("to", folder + newName + ".java");
        response.put("renameFile", file);
      }
    }
    return response;
  }

  private static String problem(Session session, Target target) {
    if (target == null) {
      return "Put the cursor on the name of a class, method, field or variable to rename it.";
    }
    Element element = target.element();
    Element renamed = element.getKind() == ElementKind.CONSTRUCTOR ? element.getEnclosingElement() : element;
    if (renamed.getKind() == ElementKind.PACKAGE) {
      return "Packages can't be renamed here. Rename the folder from the file list instead.";
    }
    String name = renamed.getSimpleName().toString();
    if (name.equals("this") || name.equals("super")) {
      return "this and super are keywords, not names you can change.";
    }
    if (session.declaration(renamed) == null) {
      return name + " belongs to " + (owningType(renamed) == null ? "the JDK" : Printer.nestedName(owningType(renamed)))
          + ", which isn't part of your code, so it can't be renamed.";
    }
    if (session.unitOf(session.declaration(renamed).getCompilationUnit()).readOnly()) {
      return name + " is declared in a read-only file.";
    }
    return null;
  }

  private static TypeElement owningType(Element element) {
    for (Element e = element; e != null; e = e.getEnclosingElement()) {
      if (e instanceof TypeElement type) {
        return type;
      }
    }
    return null;
  }

  /**
   * The elements whose names change together: a class with its constructors, and for a rename, a
   * method with every workspace method that overrides it or that it overrides.
   */
  static Set<Element> targets(Session session, Element element, boolean forRename) {
    Set<Element> targets = new LinkedHashSet<>();
    Element base = element.getKind() == ElementKind.CONSTRUCTOR ? element.getEnclosingElement() : element;
    targets.add(base);
    if (base instanceof TypeElement type) {
      targets.addAll(ElementFilter.constructorsIn(type.getEnclosedElements()));
    }
    if (forRename && base instanceof ExecutableElement method && method.getKind() == ElementKind.METHOD) {
      List<ExecutableElement> candidates = new ArrayList<>();
      for (TypeElement type : session.workspaceTypes()) {
        for (ExecutableElement other : ElementFilter.methodsIn(type.getEnclosedElements())) {
          if (other.getSimpleName().equals(method.getSimpleName())) {
            candidates.add(other);
          }
        }
      }
      boolean grew = true;
      while (grew) {
        grew = false;
        for (ExecutableElement candidate : candidates) {
          if (targets.contains(candidate)) {
            continue;
          }
          for (Element known : new ArrayList<>(targets)) {
            if (known instanceof ExecutableElement knownMethod && related(session, knownMethod, candidate)) {
              targets.add(candidate);
              grew = true;
              break;
            }
          }
        }
      }
    }
    return targets;
  }

  private static boolean related(Session session, ExecutableElement a, ExecutableElement b) {
    return a.getEnclosingElement() instanceof TypeElement ta && b.getEnclosingElement() instanceof TypeElement tb
        && (session.elements.overrides(a, b, ta) || session.elements.overrides(b, a, tb));
  }

  private static String overriddenOutsideWorkspace(Session session, ExecutableElement method) {
    if (!(method.getEnclosingElement() instanceof TypeElement owner)) {
      return null;
    }
    Describer describer = new Describer(session, null);
    for (TypeElement superType : describer.supertypes(owner)) {
      for (ExecutableElement candidate : ElementFilter.methodsIn(superType.getEnclosedElements())) {
        if (candidate.getSimpleName().equals(method.getSimpleName()) && session.elements.overrides(method, candidate, owner)
            && session.declaration(candidate) == null) {
          return Printer.nestedName(superType) + "." + candidate.getSimpleName() + "()";
        }
      }
    }
    return null;
  }

  /** Every place in the workspace where one of {@code targets} is named. */
  static List<Occurrence> occurrences(Session session, Set<Element> targets) {
    List<Occurrence> result = new ArrayList<>();
    Set<String> seen = new HashSet<>();
    for (Session.Unit unit : session.units.values()) {
      new TreePathScanner<Void, Void>() {
        private void check(boolean declaration) {
          TreePath path = getCurrentPath();
          Element element;
          try {
            element = session.trees.getElement(path);
          } catch (RuntimeException e) {
            return;
          }
          if (element == null || !targets.contains(element)) {
            return;
          }
          int[] range = session.nameRange(unit, path);
          if (range == null) {
            return;
          }
          String written = unit.text().substring(range[0], range[1]);
          if (written.equals("this") || written.equals("super") || written.equals("new")) {
            return;
          }
          if (seen.add(unit.path() + ":" + range[0])) {
            result.add(new Occurrence(unit.path(), range[0], range[1], declaration));
          }
        }

        @Override
        public Void visitIdentifier(IdentifierTree node, Void unused) {
          check(false);
          return super.visitIdentifier(node, unused);
        }

        @Override
        public Void visitMemberSelect(MemberSelectTree node, Void unused) {
          check(false);
          return super.visitMemberSelect(node, unused);
        }

        @Override
        public Void visitMemberReference(MemberReferenceTree node, Void unused) {
          check(false);
          return super.visitMemberReference(node, unused);
        }

        @Override
        public Void visitClass(ClassTree node, Void unused) {
          check(true);
          return super.visitClass(node, unused);
        }

        @Override
        public Void visitMethod(MethodTree node, Void unused) {
          check(true);
          return super.visitMethod(node, unused);
        }

        @Override
        public Void visitVariable(VariableTree node, Void unused) {
          check(true);
          return super.visitVariable(node, unused);
        }

        @Override
        public Void visitTypeParameter(TypeParameterTree node, Void unused) {
          check(true);
          return super.visitTypeParameter(node, unused);
        }
      }.scan(unit.tree(), null);
    }
    return result;
  }

  private static Map<String, Object> ok() {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    return response;
  }

  private static Map<String, Object> rejected(String message) {
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "rejected");
    response.put("error", message);
    return response;
  }
}
