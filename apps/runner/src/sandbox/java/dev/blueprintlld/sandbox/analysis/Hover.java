package dev.blueprintlld.sandbox.analysis;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.lang.model.element.Element;
import javax.lang.model.element.ElementKind;
import javax.lang.model.element.ExecutableElement;
import javax.lang.model.element.Modifier;
import javax.lang.model.element.PackageElement;
import javax.lang.model.element.TypeElement;
import javax.lang.model.element.TypeParameterElement;
import javax.lang.model.element.VariableElement;
import javax.lang.model.type.ExecutableType;
import javax.lang.model.type.TypeKind;
import javax.lang.model.type.TypeMirror;

/** Hover cards (the declaration and its Javadoc) and the documentation of a suggestion. */
final class Hover {
  private Hover() {}

  /** The {@code hover} response: Markdown sections and the range of the hovered name. */
  static Map<String, Object> hover(Env env, List<SourceFile> files, int release, String path, int offset) {
    Session session = env.session(files, release).analyze();
    Target target = Target.at(session, session.unit(path), offset);
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    if (target == null) {
      response.put("contents", List.of());
      return response;
    }
    Describer describer = new Describer(session, env.docs());
    List<String> contents = new ArrayList<>();
    contents.add("```java\n" + declaration(describer, target.element(), target.site()) + "\n```");
    String note = note(target.element());
    String doc = describer.doc(target.element());
    String rest = (note == null ? "" : note) + (doc.isBlank() ? "" : (note == null ? "" : "\n\n") + doc);
    if (!rest.isBlank()) {
      contents.add(rest);
    }
    response.put("contents", contents);
    response.put("start", target.start());
    response.put("end", target.end());
    return response;
  }

  /** The {@code doc} response: the documentation of the JDK or library element a key names. */
  static Map<String, Object> doc(Env env, int release, String key) {
    Session model = env.model(release);
    Element element = Describer.resolve(model, key);
    Map<String, Object> response = new LinkedHashMap<>();
    response.put("status", "ok");
    if (element == null) {
      response.put("documentation", null);
      return response;
    }
    Describer describer = new Describer(model, env.docs());
    String doc = describer.doc(element);
    String header = "```java\n" + declaration(describer, element, null) + "\n```";
    response.put("documentation", doc.isBlank() ? header : header + "\n\n" + doc);
    return response;
  }

  /** The element's declaration as one line of Java, with generics resolved against {@code site}. */
  static String declaration(Describer describer, Element element, TypeMirror site) {
    Printer printer = Printer.SIMPLE;
    String modifiers = modifiers(element);
    String name = element.getSimpleName().toString();
    switch (element.getKind()) {
      case METHOD -> {
        ExecutableElement method = (ExecutableElement) element;
        ExecutableType type = describer.asMember(site, method);
        return modifiers + printer.typeParameters(type) + printer.type(type.getReturnType()) + " "
            + owner(element) + name + "(" + printer.parameters(method, type, describer.paramNames(method)) + ")"
            + thrown(printer, type);
      }
      case CONSTRUCTOR -> {
        ExecutableElement constructor = (ExecutableElement) element;
        ExecutableType type = (ExecutableType) constructor.asType();
        String className = constructor.getEnclosingElement().getSimpleName().toString();
        return modifiers + className + "(" + printer.parameters(constructor, type, describer.paramNames(constructor)) + ")"
            + thrown(printer, type);
      }
      case FIELD, ENUM_CONSTANT -> {
        VariableElement field = (VariableElement) element;
        TypeMirror type = describer.asMember(site, field);
        Object constant = field.getConstantValue();
        return modifiers + printer.type(type) + " " + owner(element) + name
            + (constant == null ? "" : " = " + describer.session.elements.getConstantExpression(constant));
      }
      case LOCAL_VARIABLE, PARAMETER, EXCEPTION_PARAMETER, RESOURCE_VARIABLE, BINDING_VARIABLE -> {
        return modifiers + printer.type(element.asType()) + " " + name;
      }
      case CLASS, INTERFACE, ENUM, RECORD, ANNOTATION_TYPE -> {
        TypeElement type = (TypeElement) element;
        StringBuilder text = new StringBuilder(modifiers).append(switch (element.getKind()) {
          case INTERFACE -> "interface ";
          case ENUM -> "enum ";
          case RECORD -> "record ";
          case ANNOTATION_TYPE -> "@interface ";
          default -> "class ";
        }).append(Printer.nestedName(type));
        if (!type.getTypeParameters().isEmpty()) {
          List<String> params = new ArrayList<>();
          for (TypeParameterElement parameter : type.getTypeParameters()) {
            params.add(parameter.getSimpleName().toString());
          }
          text.append('<').append(String.join(", ", params)).append('>');
        }
        TypeMirror superclass = type.getSuperclass();
        if (superclass.getKind() == TypeKind.DECLARED && !superclass.toString().equals("java.lang.Object")
            && element.getKind() == ElementKind.CLASS) {
          text.append(" extends ").append(printer.type(superclass));
        }
        List<String> interfaces = new ArrayList<>();
        for (TypeMirror implemented : type.getInterfaces()) {
          if (!implemented.toString().startsWith("java.lang.annotation.Annotation")) {
            interfaces.add(printer.type(implemented));
          }
        }
        if (!interfaces.isEmpty()) {
          List<String> shown = interfaces.size() > 4 ? interfaces.subList(0, 4) : interfaces;
          text.append(element.getKind() == ElementKind.INTERFACE ? " extends " : " implements ")
              .append(String.join(", ", shown)).append(interfaces.size() > 4 ? ", …" : "");
        }
        return text.toString();
      }
      case TYPE_PARAMETER -> {
        TypeParameterElement parameter = (TypeParameterElement) element;
        List<String> bounds = new ArrayList<>();
        for (TypeMirror bound : parameter.getBounds()) {
          if (!bound.toString().equals("java.lang.Object")) {
            bounds.add(printer.type(bound));
          }
        }
        return name + (bounds.isEmpty() ? "" : " extends " + String.join(" & ", bounds));
      }
      case PACKAGE -> {
        return "package " + ((PackageElement) element).getQualifiedName();
      }
      default -> {
        return name;
      }
    }
  }

  private static String owner(Element element) {
    return element.getEnclosingElement() instanceof TypeElement type ? Printer.nestedName(type) + "." : "";
  }

  private static String thrown(Printer printer, ExecutableType type) {
    if (type.getThrownTypes().isEmpty()) {
      return "";
    }
    List<String> names = new ArrayList<>();
    type.getThrownTypes().forEach(t -> names.add(printer.type(t)));
    return " throws " + String.join(", ", names);
  }

  private static String modifiers(Element element) {
    StringBuilder text = new StringBuilder();
    for (Modifier modifier : element.getModifiers()) {
      if (modifier != Modifier.NATIVE && modifier != Modifier.STRICTFP && modifier != Modifier.TRANSIENT
          && modifier != Modifier.VOLATILE) {
        text.append(modifier).append(' ');
      }
    }
    return text.toString();
  }

  /** What kind of symbol this is and where it lives, in plain words. */
  private static String note(Element element) {
    Element owner = element.getEnclosingElement();
    String ownerName = owner == null ? "" : owner.getSimpleName().toString();
    return switch (element.getKind()) {
      case LOCAL_VARIABLE, RESOURCE_VARIABLE, BINDING_VARIABLE -> "Local variable";
      case EXCEPTION_PARAMETER -> "Caught exception";
      case PARAMETER -> "Parameter of " + ownerName + (owner instanceof ExecutableElement ? "()" : "");
      case FIELD -> "Field of " + ownerName;
      case ENUM_CONSTANT -> "Constant of the enum " + ownerName;
      case CLASS, INTERFACE, ENUM, RECORD, ANNOTATION_TYPE -> owner instanceof PackageElement p
          ? (p.isUnnamed() ? "In the default package" : "Package " + p.getQualifiedName())
          : "Nested in " + ownerName;
      default -> null;
    };
  }
}
