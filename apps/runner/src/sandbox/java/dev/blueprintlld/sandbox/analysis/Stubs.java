package dev.blueprintlld.sandbox.analysis;

import java.util.ArrayList;
import java.util.List;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.Modifier;
import javax.lang.model.type.ExecutableType;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;

/** Writes method stubs for overriding and implementing, as plain code or as a Monaco snippet. */
final class Stubs {
  private Stubs() {}

  /**
   * An {@code @Override} method. The body calls {@code super} when {@code callSuper}, and returns a
   * default value otherwise. Lines after the first are indented with {@code indent} per level, from
   * column zero; a snippet uses a tab and selects the body so typing replaces it.
   */
  static String method(ExecutableElement method, ExecutableType type, List<String> names, Printer printer,
      boolean callSuper, String indent, boolean snippet) {
    StringBuilder text = new StringBuilder("@Override\n");
    boolean inInterface = method.getEnclosingElement().getKind() == ElementKind.INTERFACE;
    if (method.getModifiers().contains(Modifier.PUBLIC) || inInterface) {
      text.append("public ");
    } else if (method.getModifiers().contains(Modifier.PROTECTED)) {
      text.append("protected ");
    }
    String name = method.getSimpleName().toString();
    text.append(escape(printer.typeParameters(type), snippet)).append(escape(printer.type(type.getReturnType()), snippet))
        .append(' ').append(escape(name, snippet)).append('(')
        .append(escape(printer.parameters(method, type, names), snippet)).append(')');
    if (!type.getThrownTypes().isEmpty()) {
      List<String> thrown = new ArrayList<>();
      type.getThrownTypes().forEach(t -> thrown.add(printer.type(t)));
      text.append(" throws ").append(escape(String.join(", ", thrown), snippet));
    }
    text.append(" {\n");
    boolean returns = type.getReturnType().getKind() != TypeKind.VOID;
    String body;
    if (callSuper) {
      body = (returns ? "return " : "") + "super." + name + "(" + String.join(", ", argumentNames(method, names)) + ");";
    } else {
      body = returns ? "return " + defaultValue(type.getReturnType()) + ";" : "";
    }
    if (snippet) {
      text.append('\t').append(body.isEmpty() ? "$0" : "${0:" + escapePlaceholder(body) + "}").append("\n}");
    } else {
      if (!body.isEmpty()) {
        text.append(indent).append(body).append('\n');
      }
      text.append('}');
    }
    return text.toString();
  }

  private static List<String> argumentNames(ExecutableElement method, List<String> names) {
    List<String> result = new ArrayList<>();
    for (int i = 0; i < method.getParameters().size(); i++) {
      result.add(names != null && i < names.size() ? names.get(i) : method.getParameters().get(i).getSimpleName().toString());
    }
    return result;
  }

  /** The value a stub returns: {@code false}, {@code 0} or {@code null}. */
  static String defaultValue(TypeMirror type) {
    return switch (type.getKind()) {
      case BOOLEAN -> "false";
      case BYTE, SHORT, INT, LONG, CHAR, FLOAT, DOUBLE -> "0";
      default -> "null";
    };
  }

  /** Escapes snippet syntax ({@code $}, {@code \}) in text that should appear as written. */
  static String escape(String text, boolean snippet) {
    return snippet ? text.replace("\\", "\\\\").replace("$", "\\$") : text;
  }

  /** Escapes text inside a {@code ${0:...}} placeholder, where {@code }} is special too. */
  static String escapePlaceholder(String text) {
    return text.replace("\\", "\\\\").replace("$", "\\$").replace("}", "\\}");
  }

  /** Indents every line after the first of {@code code} by {@code prefix}, and joins with {@code eol}. */
  static String indentLines(String code, String prefix, String eol) {
    String[] lines = code.split("\n", -1);
    StringBuilder result = new StringBuilder();
    for (int i = 0; i < lines.length; i++) {
      if (i > 0) {
        result.append(eol);
      }
      if (!lines[i].isEmpty()) {
        result.append(prefix).append(lines[i]);
      }
    }
    return result.toString();
  }
}
