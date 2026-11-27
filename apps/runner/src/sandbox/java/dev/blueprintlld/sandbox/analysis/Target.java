package dev.blueprintlld.sandbox.analysis;

import com.sun.source.tree.MemberReferenceTree;
import com.sun.source.tree.MemberSelectTree;
import com.sun.source.tree.NewClassTree;
import com.sun.source.tree.Tree;
import com.sun.source.util.TreePath;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.type.TypeMirror;

/**
 * The symbol under the cursor: the element a name refers to (or declares), the range of that name,
 * and, for {@code list.add}, the type of {@code list}, so generics show as {@code add(String)}.
 */
record Target(Element element, int start, int end, TypeMirror site, TreePath path, Session.Unit unit) {

  /** The symbol whose name covers {@code offset}, or null over whitespace, keywords and literals. */
  static Target at(Session session, Session.Unit unit, int offset) {
    TreePath path = session.pathAt(unit, offset);
    Tree leaf = path.getLeaf();
    switch (leaf.getKind()) {
      case IDENTIFIER, MEMBER_SELECT, MEMBER_REFERENCE, CLASS, INTERFACE, ENUM, RECORD, ANNOTATION_TYPE, METHOD,
          VARIABLE, TYPE_PARAMETER -> {
        int[] range = session.nameRange(unit, path);
        if (range == null || offset < range[0] || offset > range[1]) {
          return null;
        }
        Element element = element(session, path);
        return element == null ? null : new Target(element, range[0], range[1], site(session, path), path, unit);
      }
      case NEW_CLASS -> {
        long start = session.start(unit, leaf);
        if (start < 0 || offset > start + 3) {
          return null;
        }
        Element element = element(session, path);
        return element == null ? null : new Target(element, (int) start, (int) start + 3, null, path, unit);
      }
      default -> {
        return null;
      }
    }
  }

  private static Element element(Session session, TreePath path) {
    try {
      Element element = session.trees.getElement(path);
      if (element == null || element.getKind() == ElementKind.OTHER || element.asType() == null) {
        return null;
      }
      String name = element.getSimpleName().toString();
      return name.startsWith(Completion.PLACEHOLDER) ? null : element;
    } catch (RuntimeException e) {
      return null;
    }
  }

  private static TypeMirror site(Session session, TreePath path) {
    Tree leaf = path.getLeaf();
    try {
      if (leaf instanceof MemberSelectTree select) {
        return session.trees.getTypeMirror(new TreePath(path, select.getExpression()));
      }
      if (leaf instanceof MemberReferenceTree reference) {
        return session.trees.getTypeMirror(new TreePath(path, reference.getQualifierExpression()));
      }
      if (leaf instanceof NewClassTree) {
        return null;
      }
    } catch (RuntimeException e) {
      return null;
    }
    return null;
  }
}
