package dev.blueprintlld.sandbox.analysis;

import com.sun.source.doctree.DocCommentTree;
import com.sun.source.util.TreePath;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.element.VariableElement;
import javax.lang.model.type.DeclaredType;
import javax.lang.model.type.ExecutableType;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.util.ElementFilter;

/**
 * Names, documentation and keys for elements of one session: real parameter names (from the
 * workspace or the JDK sources), Javadoc as Markdown (inherited when a method has none of its own),
 * and the keys the suggestion list uses to fetch documentation later.
 */
final class Describer {
  final Session session;
  final Docs docs;

  Describer(Session session, Docs docs) {
    this.session = session;
    this.docs = docs;
  }

  /** The parameter names as written in the declaring source, or javac's names as a fallback. */
  List<String> paramNames(ExecutableElement method) {
    List<String> fallback = new ArrayList<>();
    method.getParameters().forEach(p -> fallback.add(p.getSimpleName().toString()));
    if (session.declaration(method) != null) {
      return fallback;
    }
    List<String> names = docs.paramNames(method, session.elements, session.types);
    return names != null && names.size() == fallback.size() ? names : fallback;
  }

  /** The parameter's {@code @param} text, for parameter hints. */
  String paramDoc(ExecutableElement method, int index) {
    if (index < 0 || index >= method.getParameters().size()) {
      return "";
    }
    TreePath declaration = session.declaration(method);
    if (declaration != null) {
      DocCommentTree doc = session.trees.getDocCommentTree(declaration);
      return DocRenderer.paramDoc(doc, method.getParameters().get(index).getSimpleName().toString());
    }
    Docs.Member member = docs.member(method, session.elements, session.types);
    if (member == null || index >= member.paramNames().size()) {
      return "";
    }
    return member.paramDocs().getOrDefault(member.paramNames().get(index), "");
  }

  /** The element's documentation as Markdown, from an overridden method when it has none. */
  String doc(Element element) {
    String own = ownDoc(element);
    if (!own.isBlank() || !(element instanceof ExecutableElement method) || method.getKind() != ElementKind.METHOD) {
      return own;
    }
    if (!(method.getEnclosingElement() instanceof TypeElement owner)) {
      return own;
    }
    for (TypeElement superType : supertypes(owner)) {
      for (ExecutableElement candidate : ElementFilter.methodsIn(superType.getEnclosedElements())) {
        if (candidate.getSimpleName().equals(method.getSimpleName())
            && session.elements.overrides(method, candidate, owner)) {
          String inherited = ownDoc(candidate);
          if (!inherited.isBlank()) {
            return inherited;
          }
        }
      }
    }
    return own;
  }

  /** The element's own documentation, without looking at what it overrides. */
  String ownDoc(Element element) {
    TreePath declaration = session.declaration(element);
    if (declaration != null) {
      DocCommentTree doc = session.trees.getDocCommentTree(declaration);
      return DocRenderer.inheritsOnly(doc) ? "" : DocRenderer.render(doc);
    }
    try {
      return docs.doc(element, session.elements, session.types);
    } catch (RuntimeException e) {
      return "";
    }
  }

  /** Every supertype of {@code type}, nearest first. */
  List<TypeElement> supertypes(TypeElement type) {
    List<TypeElement> result = new ArrayList<>();
    Set<TypeElement> seen = new HashSet<>();
    Deque<TypeMirror> work = new ArrayDeque<>(session.types.directSupertypes(type.asType()));
    while (!work.isEmpty()) {
      TypeMirror next = work.removeFirst();
      if (session.types.asElement(next) instanceof TypeElement element && seen.add(element)) {
        result.add(element);
        work.addAll(session.types.directSupertypes(next));
      }
    }
    return result;
  }

  /** The method's type as seen from {@code site} ({@code add(String)} on a {@code List<String>}). */
  ExecutableType asMember(TypeMirror site, ExecutableElement method) {
    if (site != null && site.getKind() == TypeKind.DECLARED) {
      try {
        if (session.types.asMemberOf((DeclaredType) site, method) instanceof ExecutableType type) {
          return type;
        }
      } catch (IllegalArgumentException e) {
        // Not a member of that type (a static import, for instance): use the declared type.
      }
    }
    return (ExecutableType) method.asType();
  }

  /** The field's type as seen from {@code site}. */
  TypeMirror asMember(TypeMirror site, VariableElement field) {
    if (site != null && site.getKind() == TypeKind.DECLARED) {
      try {
        return session.types.asMemberOf((DeclaredType) site, field);
      } catch (IllegalArgumentException e) {
        // Fall back to the declared type.
      }
    }
    return field.asType();
  }

  /**
   * A key that finds a JDK or library element again in another session, such as
   * {@code java.util.List#add(int,java.lang.Object)}. Null for elements without one.
   */
  String key(Element element) {
    switch (element.getKind()) {
      case CLASS, INTERFACE, ENUM, RECORD, ANNOTATION_TYPE -> {
        return ((TypeElement) element).getQualifiedName().toString();
      }
      case METHOD, CONSTRUCTOR -> {
        if (!(element.getEnclosingElement() instanceof TypeElement owner)) {
          return null;
        }
        List<String> params = new ArrayList<>();
        for (VariableElement p : ((ExecutableElement) element).getParameters()) {
          params.add(session.types.erasure(p.asType()).toString());
        }
        String name = element.getKind() == ElementKind.CONSTRUCTOR ? "<init>" : element.getSimpleName().toString();
        return owner.getQualifiedName() + "#" + name + "(" + String.join(",", params) + ")";
      }
      case FIELD, ENUM_CONSTANT -> {
        return element.getEnclosingElement() instanceof TypeElement owner
            ? owner.getQualifiedName() + "#" + element.getSimpleName() : null;
      }
      default -> {
        return null;
      }
    }
  }

  /** Finds the element a {@link #key} names, in {@code session}; null when it no longer exists. */
  static Element resolve(Session session, String key) {
    int hash = key.indexOf('#');
    TypeElement type = session.elements.getTypeElement(hash < 0 ? key : key.substring(0, hash));
    if (type == null || hash < 0) {
      return type;
    }
    String member = key.substring(hash + 1);
    int paren = member.indexOf('(');
    if (paren < 0) {
      for (VariableElement field : ElementFilter.fieldsIn(type.getEnclosedElements())) {
        if (field.getSimpleName().contentEquals(member)) {
          return field;
        }
      }
      return null;
    }
    String name = member.substring(0, paren);
    String inner = member.substring(paren + 1, member.length() - 1);
    List<String> wanted = inner.isEmpty() ? List.of() : List.of(inner.split(","));
    for (Element element : type.getEnclosedElements()) {
      if (!(element instanceof ExecutableElement executable)) {
        continue;
      }
      boolean nameMatches = name.equals("<init>")
          ? element.getKind() == ElementKind.CONSTRUCTOR
          : element.getKind() == ElementKind.METHOD && element.getSimpleName().contentEquals(name);
      if (!nameMatches || executable.getParameters().size() != wanted.size()) {
        continue;
      }
      boolean same = true;
      for (int i = 0; i < wanted.size() && same; i++) {
        same = session.types.erasure(executable.getParameters().get(i).asType()).toString().equals(wanted.get(i));
      }
      if (same) {
        return element;
      }
    }
    return null;
  }
}
