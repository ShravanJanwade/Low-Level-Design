package dev.blueprintlld.sandbox.analysis;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.type.ArrayType;
import javax.lang.model.type.DeclaredType;
import javax.lang.model.type.ExecutableType;
import javax.lang.model.type.IntersectionType;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;
import javax.lang.model.type.TypeVariable;
import javax.lang.model.type.UnionType;
import javax.lang.model.type.WildcardType;

/**
 * Writes types and signatures the way a learner reads them: {@code List<String>}, not
 * {@code java.util.List<java.lang.String>}. Generated code passes a namer that adds imports.
 */
final class Printer {
  /** Simple names, with nested types written as {@code Map.Entry}. */
  static final Printer SIMPLE = new Printer(Printer::nestedName);

  private final Function<TypeElement, String> namer;

  Printer(Function<TypeElement, String> namer) {
    this.namer = namer;
  }

  /** {@code Map.Entry} for a nested type, {@code List} for a top-level one. */
  static String nestedName(TypeElement type) {
    StringBuilder name = new StringBuilder(type.getSimpleName());
    for (var outer = type.getEnclosingElement(); outer instanceof TypeElement t; outer = t.getEnclosingElement()) {
      name.insert(0, t.getSimpleName() + ".");
    }
    return name.toString();
  }

  String type(TypeMirror type) {
    return type(type, 0);
  }

  private String type(TypeMirror type, int depth) {
    if (type == null) {
      return "";
    }
    if (depth > 6) {
      return "…";
    }
    return switch (type.getKind()) {
      case DECLARED -> {
        DeclaredType declared = (DeclaredType) type;
        String name = declared.asElement() instanceof TypeElement element ? namer.apply(element) : declared.toString();
        if (declared.getTypeArguments().isEmpty()) {
          yield name;
        }
        List<String> args = new ArrayList<>();
        declared.getTypeArguments().forEach(arg -> args.add(type(arg, depth + 1)));
        yield name + "<" + String.join(", ", args) + ">";
      }
      case ARRAY -> type(((ArrayType) type).getComponentType(), depth + 1) + "[]";
      case TYPEVAR -> {
        TypeVariable variable = (TypeVariable) type;
        if (!variable.asElement().getSimpleName().contentEquals("<captured wildcard>")) {
          yield variable.asElement().getSimpleName().toString();
        }
        TypeMirror lower = variable.getLowerBound();
        if (lower != null && lower.getKind() != TypeKind.NULL && lower.getKind() != TypeKind.NONE) {
          yield "? super " + type(lower, depth + 1);
        }
        TypeMirror upper = variable.getUpperBound();
        yield upper == null || upper.toString().equals("java.lang.Object") ? "?" : "? extends " + type(upper, depth + 1);
      }
      case WILDCARD -> {
        WildcardType wildcard = (WildcardType) type;
        if (wildcard.getExtendsBound() != null) {
          yield "? extends " + type(wildcard.getExtendsBound(), depth + 1);
        }
        yield wildcard.getSuperBound() != null ? "? super " + type(wildcard.getSuperBound(), depth + 1) : "?";
      }
      case INTERSECTION -> join(((IntersectionType) type).getBounds(), " & ", depth);
      case UNION -> join(((UnionType) type).getAlternatives(), " | ", depth);
      case VOID -> "void";
      case NONE -> "";
      case NULL -> "null";
      default -> type.toString();
    };
  }

  private String join(List<? extends TypeMirror> types, String separator, int depth) {
    List<String> parts = new ArrayList<>();
    types.forEach(t -> parts.add(type(t, depth + 1)));
    return String.join(separator, parts);
  }

  /** {@code int index, String element}: the parameters as declared, varargs written with {@code ...}. */
  String parameters(ExecutableElement method, ExecutableType type, List<String> names) {
    List<? extends TypeMirror> types = type.getParameterTypes();
    List<String> parts = new ArrayList<>();
    for (int i = 0; i < types.size(); i++) {
      TypeMirror parameter = types.get(i);
      String written = method.isVarArgs() && i == types.size() - 1 && parameter instanceof ArrayType array
          ? type(array.getComponentType()) + "..."
          : type(parameter);
      String name = names != null && i < names.size() ? names.get(i)
          : i < method.getParameters().size() ? method.getParameters().get(i).getSimpleName().toString() : "arg" + i;
      parts.add(written + " " + name);
    }
    return String.join(", ", parts);
  }

  /** {@code <T> } for a generic method, or "". */
  String typeParameters(ExecutableType type) {
    if (type.getTypeVariables().isEmpty()) {
      return "";
    }
    List<String> parts = new ArrayList<>();
    for (TypeVariable variable : type.getTypeVariables()) {
      String name = variable.asElement().getSimpleName().toString();
      TypeMirror bound = variable.getUpperBound();
      parts.add(bound == null || bound.toString().equals("java.lang.Object") ? name : name + " extends " + type(bound));
    }
    return "<" + String.join(", ", parts) + "> ";
  }
}
