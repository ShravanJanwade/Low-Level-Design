package dev.blueprintlld.sandbox.analysis;

import com.sun.source.doctree.DocCommentTree;
import com.sun.source.doctree.DocTree;
import com.sun.source.doctree.EndElementTree;
import com.sun.source.doctree.EntityTree;
import com.sun.source.doctree.ErroneousTree;
import com.sun.source.doctree.IndexTree;
import com.sun.source.doctree.LinkTree;
import com.sun.source.doctree.LiteralTree;
import com.sun.source.doctree.ParamTree;
import com.sun.source.doctree.ReferenceTree;
import com.sun.source.doctree.ReturnTree;
import com.sun.source.doctree.SnippetTree;
import com.sun.source.doctree.StartElementTree;
import com.sun.source.doctree.SummaryTree;
import com.sun.source.doctree.SystemPropertyTree;
import com.sun.source.doctree.TextTree;
import com.sun.source.doctree.ThrowsTree;
import com.sun.source.doctree.UnknownInlineTagTree;
import com.sun.source.doctree.ValueTree;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/** Turns a Javadoc comment into the Markdown that Monaco shows in hovers and the suggestion list. */
final class DocRenderer {
  private static final int MAX_BODY = 1600;
  private static final Pattern QUALIFIER = Pattern.compile("\\b(?:[a-z][\\w$]*\\.)+([A-Z])");
  private static final Pattern SNIPPET_MARKUP =
      Pattern.compile("\\s*//\\s*@(?:highlight|replace|link|start|end)\\b.*$", Pattern.MULTILINE);

  private final StringBuilder out = new StringBuilder();
  private boolean inPre;
  private int codeDepth;

  private DocRenderer() {}

  /** The comment as Markdown: the description (shortened), then parameters, return and throws. */
  static String render(DocCommentTree doc) {
    if (doc == null) {
      return "";
    }
    String body = truncate(tidy(inline(doc.getFullBody())), MAX_BODY);
    String deprecated = null;
    String returns = null;
    List<String> params = new ArrayList<>();
    List<String> exceptions = new ArrayList<>();
    for (DocTree tag : doc.getBlockTags()) {
      switch (tag.getKind()) {
        case DEPRECATED -> deprecated = tidy(inline(((com.sun.source.doctree.DeprecatedTree) tag).getBody()));
        case PARAM -> {
          ParamTree param = (ParamTree) tag;
          String name = param.getName() == null ? "" : param.getName().getName().toString();
          String description = tidy(inline(param.getDescription()));
          params.add("- `" + (param.isTypeParameter() ? "<" + name + ">" : name) + "`"
              + (description.isEmpty() ? "" : " " + description));
        }
        case RETURN -> returns = tidy(inline(((ReturnTree) tag).getDescription()));
        case THROWS, EXCEPTION -> {
          ThrowsTree thrown = (ThrowsTree) tag;
          String name = thrown.getExceptionName() == null ? "" : shorten(thrown.getExceptionName().getSignature());
          String description = tidy(inline(thrown.getDescription()));
          exceptions.add("- `" + name + "`" + (description.isEmpty() ? "" : " " + description));
        }
        default -> {
          // @see, @since, @author and the rest stay out of the hover.
        }
      }
    }
    StringBuilder result = new StringBuilder();
    if (deprecated != null) {
      result.append("**Deprecated.** ").append(deprecated).append("\n\n");
    }
    result.append(body);
    if (!params.isEmpty()) {
      result.append("\n\n**Parameters**\n\n").append(String.join("\n", params));
    }
    if (returns != null && !returns.isEmpty()) {
      result.append("\n\n**Returns** ").append(returns);
    }
    if (!exceptions.isEmpty()) {
      result.append("\n\n**Throws**\n\n").append(String.join("\n", exceptions));
    }
    return result.toString().strip();
  }

  /** The description of one {@code @param}, for parameter hints. */
  static String paramDoc(DocCommentTree doc, String name) {
    if (doc == null) {
      return "";
    }
    for (DocTree tag : doc.getBlockTags()) {
      if (tag instanceof ParamTree param && !param.isTypeParameter() && param.getName() != null
          && param.getName().getName().contentEquals(name)) {
        return tidy(inline(param.getDescription()));
      }
    }
    return "";
  }

  /** Whether the comment has nothing of its own beyond {@code {@inheritDoc}}. */
  static boolean inheritsOnly(DocCommentTree doc) {
    if (doc == null) {
      return true;
    }
    for (DocTree tree : doc.getFullBody()) {
      if (tree.getKind() == DocTree.Kind.TEXT && ((TextTree) tree).getBody().isBlank()) {
        continue;
      }
      if (tree.getKind() != DocTree.Kind.INHERIT_DOC) {
        return false;
      }
    }
    return true;
  }

  private static String inline(List<? extends DocTree> trees) {
    DocRenderer renderer = new DocRenderer();
    renderer.nodes(trees);
    if (renderer.inPre) {
      renderer.out.append("\n```");
    }
    return renderer.out.toString();
  }

  private void nodes(List<? extends DocTree> trees) {
    for (DocTree tree : trees) {
      node(tree);
    }
  }

  private void node(DocTree tree) {
    switch (tree.getKind()) {
      case TEXT -> text(((TextTree) tree).getBody());
      case START_ELEMENT -> start((StartElementTree) tree);
      case END_ELEMENT -> end((EndElementTree) tree);
      case ENTITY -> text(entity(((EntityTree) tree).getName().toString()));
      case CODE -> code(((LiteralTree) tree).getBody().getBody());
      case LITERAL -> text(((LiteralTree) tree).getBody().getBody());
      case LINK, LINK_PLAIN -> link((LinkTree) tree);
      case VALUE -> {
        ReferenceTree reference = ((ValueTree) tree).getReference();
        if (reference != null) {
          code(shorten(reference.getSignature()));
        }
      }
      case INHERIT_DOC, COMMENT -> {
        // Nothing to show of its own.
      }
      case SNIPPET -> {
        TextTree body = ((SnippetTree) tree).getBody();
        if (body != null) {
          paragraph();
          out.append("```java\n").append(SNIPPET_MARKUP.matcher(body.getBody()).replaceAll("").stripTrailing()).append("\n```");
          paragraph();
        }
      }
      case SUMMARY -> nodes(((SummaryTree) tree).getSummary());
      case INDEX -> node(((IndexTree) tree).getSearchTerm());
      case SYSTEM_PROPERTY -> code(((SystemPropertyTree) tree).getPropertyName().toString());
      case RETURN -> {
        text("Returns ");
        nodes(((ReturnTree) tree).getDescription());
      }
      case ERRONEOUS -> text(((ErroneousTree) tree).getBody());
      case UNKNOWN_INLINE_TAG -> nodes(((UnknownInlineTagTree) tree).getContent());
      default -> text(tree.toString());
    }
  }

  private void text(String text) {
    if (inPre) {
      out.append(text);
    } else {
      out.append(text.replaceAll("\\s+", " "));
    }
  }

  private void code(String text) {
    if (inPre) {
      out.append(text);
      return;
    }
    String fence = text.contains("`") ? "``" : "`";
    out.append(fence).append(text.strip().replaceAll("\\s+", " ")).append(fence);
  }

  private void link(LinkTree link) {
    if (!link.getLabel().isEmpty()) {
      nodes(link.getLabel());
    } else if (link.getReference() != null) {
      code(shorten(link.getReference().getSignature()));
    }
  }

  private void start(StartElementTree element) {
    String name = element.getName().toString().toLowerCase(Locale.ROOT);
    switch (name) {
      case "p", "blockquote" -> paragraph();
      case "br" -> out.append('\n');
      case "pre" -> {
        paragraph();
        out.append("```java\n");
        inPre = true;
      }
      case "code", "tt", "kbd", "samp", "var" -> {
        if (!inPre) {
          out.append('`');
          codeDepth++;
        }
      }
      case "b", "strong" -> out.append("**");
      case "i", "em", "cite", "dfn" -> out.append('*');
      case "li" -> out.append("\n- ");
      case "ul", "ol", "dl", "table", "tr", "dd" -> out.append('\n');
      case "dt" -> out.append("\n\n**");
      case "h1", "h2", "h3", "h4", "h5", "h6" -> {
        paragraph();
        out.append("**");
      }
      case "td", "th" -> out.append(' ');
      default -> {
        // Anchors and other tags keep only their text.
      }
    }
  }

  private void end(EndElementTree element) {
    String name = element.getName().toString().toLowerCase(Locale.ROOT);
    switch (name) {
      case "pre" -> {
        if (inPre) {
          if (out.length() > 0 && out.charAt(out.length() - 1) != '\n') {
            out.append('\n');
          }
          out.append("```");
          inPre = false;
          paragraph();
        }
      }
      case "code", "tt", "kbd", "samp", "var" -> {
        if (!inPre && codeDepth > 0) {
          out.append('`');
          codeDepth--;
        }
      }
      case "b", "strong", "dt" -> out.append("**");
      case "i", "em", "cite", "dfn" -> out.append('*');
      case "h1", "h2", "h3", "h4", "h5", "h6" -> {
        out.append("**");
        paragraph();
      }
      case "p", "ul", "ol", "dl", "table", "blockquote" -> paragraph();
      default -> {
        // Nothing to close.
      }
    }
  }

  private void paragraph() {
    out.append("\n\n");
  }

  private static String entity(String name) {
    return switch (name) {
      case "lt" -> "<";
      case "gt" -> ">";
      case "amp" -> "&";
      case "quot" -> "\"";
      case "apos" -> "'";
      case "nbsp" -> " ";
      case "ndash" -> "\u2013";
      case "mdash" -> "\u2014";
      case "hellip" -> "\u2026";
      default -> {
        try {
          if (name.startsWith("#x") || name.startsWith("#X")) {
            yield new String(Character.toChars(Integer.parseInt(name.substring(2), 16)));
          }
          if (name.startsWith("#")) {
            yield new String(Character.toChars(Integer.parseInt(name.substring(1))));
          }
        } catch (IllegalArgumentException e) {
          // Not a numeric entity: show it as written.
        }
        yield "&" + name + ";";
      }
    };
  }

  /** {@code java.util.List#add(java.lang.Object)} becomes {@code List.add(Object)}. */
  static String shorten(String signature) {
    String text = signature.startsWith("#") ? signature.substring(1) : signature.replace('#', '.');
    return QUALIFIER.matcher(text).replaceAll("$1");
  }

  /** Collapses blank lines and stray spaces outside code fences, and dedents the fences. */
  static String tidy(String markdown) {
    String[] lines = markdown.split("\n", -1);
    StringBuilder result = new StringBuilder();
    List<String> fence = null;
    int blanks = 0;
    for (String line : lines) {
      if (fence != null) {
        if (line.strip().equals("```")) {
          appendDedented(result, fence);
          result.append("```\n");
          fence = null;
        } else {
          fence.add(line);
        }
        continue;
      }
      String trimmed = line.strip().replaceAll(" {2,}", " ");
      if (trimmed.startsWith("```")) {
        result.append(trimmed).append('\n');
        fence = new ArrayList<>();
        blanks = 0;
        continue;
      }
      if (trimmed.isEmpty()) {
        blanks++;
        if (blanks == 1 && result.length() > 0) {
          result.append('\n');
        }
        continue;
      }
      blanks = 0;
      result.append(trimmed).append('\n');
    }
    if (fence != null) {
      appendDedented(result, fence);
      result.append("```\n");
    }
    return result.toString().strip();
  }

  private static void appendDedented(StringBuilder result, List<String> lines) {
    while (!lines.isEmpty() && lines.get(0).isBlank()) {
      lines.remove(0);
    }
    while (!lines.isEmpty() && lines.get(lines.size() - 1).isBlank()) {
      lines.remove(lines.size() - 1);
    }
    int common = Integer.MAX_VALUE;
    for (String line : lines) {
      if (!line.isBlank()) {
        int indent = 0;
        while (indent < line.length() && line.charAt(indent) == ' ') {
          indent++;
        }
        common = Math.min(common, indent);
      }
    }
    for (String line : lines) {
      result.append(line.isBlank() ? "" : line.substring(Math.min(common, line.length()))).append('\n');
    }
  }

  /** Cuts long text at a paragraph or sentence boundary, never inside a code fence. */
  static String truncate(String text, int max) {
    if (text.length() <= max) {
      return text;
    }
    int cut = text.lastIndexOf("\n\n", max);
    if (cut < max / 3) {
      cut = text.lastIndexOf(". ", max);
      cut = cut < max / 3 ? max : cut + 1;
    }
    String head = text.substring(0, cut).stripTrailing();
    int fences = 0;
    for (int i = head.indexOf("```"); i >= 0; i = head.indexOf("```", i + 3)) {
      fences++;
    }
    return head + (fences % 2 == 1 ? "\n```" : "") + "\n\n\u2026";
  }
}
