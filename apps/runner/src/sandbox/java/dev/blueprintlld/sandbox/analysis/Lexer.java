package dev.blueprintlld.sandbox.analysis;

import java.util.BitSet;

/**
 * Plain-text helpers over Java source: which characters sit inside comments and literals, and the
 * identifiers and lines around an offset. Analysis needs these before (and besides) javac's trees,
 * because the code being typed rarely parses cleanly.
 */
final class Lexer {
  private Lexer() {}

  /**
   * Marks every character inside a comment, string, character literal or text block, delimiters
   * included. Unterminated strings stop at the end of their line.
   */
  static BitSet nonCode(CharSequence s) {
    BitSet bits = new BitSet(s.length());
    int n = s.length();
    int i = 0;
    while (i < n) {
      char c = s.charAt(i);
      int end;
      if (c == '/' && i + 1 < n && s.charAt(i + 1) == '/') {
        end = i;
        while (end < n && s.charAt(end) != '\n' && s.charAt(end) != '\r') {
          end++;
        }
      } else if (c == '/' && i + 1 < n && s.charAt(i + 1) == '*') {
        end = indexOf(s, "*/", i + 2);
        end = end < 0 ? n : end + 2;
      } else if (c == '"' && startsWith(s, i, "\"\"\"")) {
        end = textBlockEnd(s, i + 3);
      } else if (c == '"' || c == '\'') {
        end = literalEnd(s, i + 1, c);
      } else {
        i++;
        continue;
      }
      bits.set(i, end);
      i = end;
    }
    return bits;
  }

  /**
   * Whether a cursor at {@code offset} is inside a comment or literal, where completion and hints
   * make no sense. A cursor right after a closed string or block comment is outside it.
   */
  static boolean insideNonCode(CharSequence s, int offset) {
    int n = s.length();
    int i = 0;
    while (i < n && i < offset) {
      char c = s.charAt(i);
      int end;
      boolean openEnded;
      if (c == '/' && i + 1 < n && s.charAt(i + 1) == '/') {
        end = i;
        while (end < n && s.charAt(end) != '\n' && s.charAt(end) != '\r') {
          end++;
        }
        openEnded = true;
      } else if (c == '/' && i + 1 < n && s.charAt(i + 1) == '*') {
        int close = indexOf(s, "*/", i + 2);
        end = close < 0 ? n : close + 2;
        openEnded = close < 0;
      } else if (c == '"' && startsWith(s, i, "\"\"\"")) {
        end = textBlockEnd(s, i + 3);
        openEnded = !(end >= i + 6 && startsWith(s, end - 3, "\"\"\""));
      } else if (c == '"' || c == '\'') {
        end = literalEnd(s, i + 1, c);
        openEnded = end <= i + 1 || s.charAt(end - 1) != c || end == i + 1;
      } else {
        i++;
        continue;
      }
      if (offset < end || (offset == end && openEnded)) {
        return true;
      }
      i = end;
    }
    return false;
  }

  private static int textBlockEnd(CharSequence s, int from) {
    int n = s.length();
    int j = from;
    while (j < n) {
      if (s.charAt(j) == '\\') {
        j += 2;
      } else if (startsWith(s, j, "\"\"\"")) {
        return j + 3;
      } else {
        j++;
      }
    }
    return n;
  }

  private static int literalEnd(CharSequence s, int from, char quote) {
    int n = s.length();
    int j = from;
    while (j < n) {
      char d = s.charAt(j);
      if (d == '\\') {
        j += 2;
        continue;
      }
      if (d == quote) {
        return j + 1;
      }
      if (d == '\n' || d == '\r') {
        return j;
      }
      j++;
    }
    return n;
  }

  static boolean startsWith(CharSequence s, int at, String text) {
    if (at < 0 || at + text.length() > s.length()) {
      return false;
    }
    for (int k = 0; k < text.length(); k++) {
      if (s.charAt(at + k) != text.charAt(k)) {
        return false;
      }
    }
    return true;
  }

  static int indexOf(CharSequence s, String text, int from) {
    for (int i = Math.max(from, 0); i + text.length() <= s.length(); i++) {
      if (startsWith(s, i, text)) {
        return i;
      }
    }
    return -1;
  }

  /** Where the identifier that ends at {@code offset} starts ({@code offset} itself when there is none). */
  static int identifierStart(CharSequence s, int offset) {
    int i = Math.min(offset, s.length());
    while (i > 0 && isIdentifierPart(s.charAt(i - 1))) {
      i--;
    }
    return i;
  }

  /** Where the identifier that contains or starts at {@code offset} ends. */
  static int identifierEnd(CharSequence s, int offset) {
    int i = Math.max(offset, 0);
    while (i < s.length() && isIdentifierPart(s.charAt(i))) {
      i++;
    }
    return i;
  }

  static boolean isIdentifierPart(char c) {
    return Character.isJavaIdentifierPart(c) && !Character.isIdentifierIgnorable(c);
  }

  /** The position just after the last non-whitespace character before {@code offset}. */
  static int skipWhitespaceBack(CharSequence s, int offset) {
    int i = Math.min(offset, s.length());
    while (i > 0 && Character.isWhitespace(s.charAt(i - 1))) {
      i--;
    }
    return i;
  }

  /** The first non-whitespace position at or after {@code offset}. */
  static int skipWhitespace(CharSequence s, int offset) {
    int i = Math.max(offset, 0);
    while (i < s.length() && Character.isWhitespace(s.charAt(i))) {
      i++;
    }
    return i;
  }

  /** Whether only whitespace or a line comment follows {@code offset} on its line. */
  static boolean restOfLineBlank(CharSequence s, int offset) {
    for (int i = offset; i < s.length(); i++) {
      char c = s.charAt(i);
      if (c == '\n' || c == '\r') {
        return true;
      }
      if (c == '/' && i + 1 < s.length() && s.charAt(i + 1) == '/') {
        return true;
      }
      if (!Character.isWhitespace(c)) {
        return false;
      }
    }
    return true;
  }

  static int lineStart(CharSequence s, int offset) {
    int i = Math.min(offset, s.length());
    while (i > 0 && s.charAt(i - 1) != '\n' && s.charAt(i - 1) != '\r') {
      i--;
    }
    return i;
  }

  /** The end of the line holding {@code offset}, before its line break. */
  static int lineEnd(CharSequence s, int offset) {
    int i = Math.max(offset, 0);
    while (i < s.length() && s.charAt(i) != '\n' && s.charAt(i) != '\r') {
      i++;
    }
    return i;
  }

  /** The start of the next line after {@code offset}, past one line break. */
  static int nextLineStart(CharSequence s, int offset) {
    int i = lineEnd(s, offset);
    if (i < s.length() && s.charAt(i) == '\r') {
      i++;
    }
    if (i < s.length() && s.charAt(i) == '\n') {
      i++;
    }
    return i;
  }

  /** The leading whitespace of the line holding {@code offset}. */
  static String indentOf(CharSequence s, int offset) {
    int start = lineStart(s, offset);
    int i = start;
    while (i < s.length() && (s.charAt(i) == ' ' || s.charAt(i) == '\t')) {
      i++;
    }
    return s.subSequence(start, i).toString();
  }

  /** Whether the line holding {@code offset} is empty or only whitespace. */
  static boolean blankLine(CharSequence s, int offset) {
    int end = lineEnd(s, offset);
    for (int i = lineStart(s, offset); i < end; i++) {
      if (!Character.isWhitespace(s.charAt(i))) {
        return false;
      }
    }
    return true;
  }

  /** The file's line separator: CRLF when it already uses one, LF otherwise. */
  static String lineSeparator(CharSequence s) {
    return indexOf(s, "\r\n", 0) >= 0 ? "\r\n" : "\n";
  }

  /** The indentation step the file uses: a tab, or its most common run of spaces (four by default). */
  static String indentUnit(CharSequence s) {
    int[] counts = new int[9];
    int tabs = 0;
    int i = 0;
    int previous = 0;
    while (i < s.length()) {
      int start = i;
      int spaces = 0;
      while (i < s.length() && s.charAt(i) == ' ') {
        spaces++;
        i++;
      }
      if (i < s.length() && s.charAt(i) == '\t') {
        tabs++;
      }
      boolean blank = i >= s.length() || s.charAt(i) == '\n' || s.charAt(i) == '\r';
      if (!blank && spaces > previous && spaces - previous <= 8) {
        counts[spaces - previous]++;
      }
      if (!blank) {
        previous = spaces;
      }
      i = nextLineStart(s, start);
      if (i == start) {
        break;
      }
    }
    int best = 4;
    int bestCount = 0;
    for (int width = 2; width <= 8; width++) {
      if (counts[width] > bestCount) {
        best = width;
        bestCount = counts[width];
      }
    }
    return tabs > bestCount ? "\t" : " ".repeat(best);
  }

  /**
   * How many parentheses before {@code offset} are still open in the code being typed, counted back
   * to the enclosing brace. Parentheses inside comments and literals are ignored.
   */
  static int unclosedParens(CharSequence s, BitSet nonCode, int offset) {
    int depth = 0;
    int braces = 0;
    int open = 0;
    for (int i = Math.min(offset, s.length()) - 1; i >= 0; i--) {
      if (nonCode.get(i)) {
        continue;
      }
      char c = s.charAt(i);
      if (c == ')') {
        depth++;
      } else if (c == '(') {
        if (depth == 0) {
          open++;
        } else {
          depth--;
        }
      } else if (c == '}') {
        braces++;
      } else if (c == '{') {
        if (braces == 0) {
          break;
        }
        braces--;
      }
    }
    return open;
  }

  /**
   * Finds {@code name} as a whole identifier in code (not in comments or literals) at or after
   * {@code from}; -1 when it doesn't appear before {@code limit}.
   */
  static int findIdentifier(CharSequence s, BitSet nonCode, String name, int from, int limit) {
    int end = Math.min(limit, s.length());
    for (int i = Math.max(from, 0); i + name.length() <= end; i++) {
      if (nonCode.get(i) || !startsWith(s, i, name)) {
        continue;
      }
      boolean startOk = i == 0 || !isIdentifierPart(s.charAt(i - 1));
      int after = i + name.length();
      boolean endOk = after >= s.length() || !isIdentifierPart(s.charAt(after));
      if (startOk && endOk) {
        return i;
      }
    }
    return -1;
  }

  /** The next occurrence of {@code c} in code at or after {@code from}, or -1. */
  static int findCode(CharSequence s, BitSet nonCode, char c, int from) {
    for (int i = Math.max(from, 0); i < s.length(); i++) {
      if (!nonCode.get(i) && s.charAt(i) == c) {
        return i;
      }
    }
    return -1;
  }
}
