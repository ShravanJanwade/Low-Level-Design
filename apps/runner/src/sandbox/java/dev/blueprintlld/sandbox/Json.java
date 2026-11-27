package dev.blueprintlld.sandbox;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** A small JSON reader and writer: objects become LinkedHashMaps, arrays Lists, numbers Long or Double. */
public final class Json {
  private static final int MAX_DEPTH = 64;

  private Json() {}

  /** Parses one complete JSON document. */
  public static Object parse(String text) {
    Parser parser = new Parser(text);
    Object value = parser.readValue(0);
    parser.skipWhitespace();
    if (!parser.atEnd()) {
      throw parser.error("Unexpected text after the JSON value");
    }
    return value;
  }

  /** Writes a value as compact JSON. */
  public static String write(Object value) {
    StringBuilder out = new StringBuilder();
    new Writer(out, false).value(value, 0);
    return out.toString();
  }

  /** Writes a value as JSON indented by two spaces. */
  public static String writePretty(Object value) {
    StringBuilder out = new StringBuilder();
    new Writer(out, true).value(value, 0);
    return out.toString();
  }

  /** Casts a parsed value to an object, or fails with a message naming {@code what}. */
  @SuppressWarnings("unchecked")
  public static Map<String, Object> asObject(Object value, String what) {
    if (value instanceof Map<?, ?> map) {
      return (Map<String, Object>) map;
    }
    throw new JsonException(what + " must be a JSON object");
  }

  /** Casts a parsed value to an array, or fails with a message naming {@code what}. */
  @SuppressWarnings("unchecked")
  public static List<Object> asArray(Object value, String what) {
    if (value instanceof List<?> list) {
      return (List<Object>) list;
    }
    throw new JsonException(what + " must be a JSON array");
  }

  /** Reads an optional string member; null when absent or JSON null. */
  public static String optString(Map<String, Object> object, String key) {
    Object value = object.get(key);
    if (value == null) {
      return null;
    }
    if (value instanceof String text) {
      return text;
    }
    throw new JsonException("\"" + key + "\" must be a string");
  }

  /** Thrown for malformed JSON or values of the wrong type. */
  public static final class JsonException extends IllegalArgumentException {
    private static final long serialVersionUID = 1L;

    /** Creates an exception with a readable message. */
    public JsonException(String message) {
      super(message);
    }
  }

  /** Recursive-descent parser over a string. */
  private static final class Parser {
    private final String text;
    private int pos;

    Parser(String text) {
      this.text = text;
    }

    Object readValue(int depth) {
      if (depth > MAX_DEPTH) {
        throw error("JSON is nested too deeply");
      }
      skipWhitespace();
      if (atEnd()) {
        throw error("Unexpected end of JSON");
      }
      char c = text.charAt(pos);
      if (c == '{') {
        return readObject(depth);
      }
      if (c == '[') {
        return readArray(depth);
      }
      if (c == '"') {
        return readString();
      }
      if (c == 't' || c == 'f' || c == 'n') {
        return readLiteral();
      }
      return readNumber();
    }

    private Map<String, Object> readObject(int depth) {
      pos++;
      Map<String, Object> map = new LinkedHashMap<>();
      skipWhitespace();
      if (peek() == '}') {
        pos++;
        return map;
      }
      while (true) {
        skipWhitespace();
        if (peek() != '"') {
          throw error("Expected a string key");
        }
        String key = readString();
        skipWhitespace();
        expect(':');
        map.put(key, readValue(depth + 1));
        skipWhitespace();
        char c = next();
        if (c == '}') {
          return map;
        }
        if (c != ',') {
          throw error("Expected ',' or '}'");
        }
      }
    }

    private List<Object> readArray(int depth) {
      pos++;
      List<Object> list = new ArrayList<>();
      skipWhitespace();
      if (peek() == ']') {
        pos++;
        return list;
      }
      while (true) {
        list.add(readValue(depth + 1));
        skipWhitespace();
        char c = next();
        if (c == ']') {
          return list;
        }
        if (c != ',') {
          throw error("Expected ',' or ']'");
        }
      }
    }

    private String readString() {
      pos++;
      StringBuilder out = new StringBuilder();
      while (true) {
        int start = pos;
        while (pos < text.length() && text.charAt(pos) != '"' && text.charAt(pos) != '\\'
            && text.charAt(pos) >= 0x20) {
          pos++;
        }
        out.append(text, start, pos);
        if (atEnd()) {
          throw error("Unterminated string");
        }
        char c = text.charAt(pos++);
        if (c == '"') {
          return out.toString();
        }
        if (c != '\\') {
          throw error("Control character inside a string");
        }
        out.append(readEscape());
      }
    }

    private char readEscape() {
      char e = next();
      return switch (e) {
        case '"', '\\', '/' -> e;
        case 'b' -> '\b';
        case 'f' -> '\f';
        case 'n' -> '\n';
        case 'r' -> '\r';
        case 't' -> '\t';
        case 'u' -> readUnicode();
        default -> throw error("Unknown escape \\" + e);
      };
    }

    private char readUnicode() {
      if (pos + 4 > text.length()) {
        throw error("Truncated \\u escape");
      }
      String hex = text.substring(pos, pos + 4);
      pos += 4;
      try {
        return (char) Integer.parseInt(hex, 16);
      } catch (NumberFormatException e) {
        throw error("Invalid \\u escape");
      }
    }

    private Object readLiteral() {
      for (String word : new String[] {"true", "false", "null"}) {
        if (text.startsWith(word, pos)) {
          pos += word.length();
          return word.equals("null") ? null : Boolean.valueOf(word);
        }
      }
      throw error("Unknown literal");
    }

    private Object readNumber() {
      int start = pos;
      if (peek() == '-') {
        pos++;
      }
      boolean decimal = false;
      while (!atEnd()) {
        char c = text.charAt(pos);
        if (c == '.' || c == 'e' || c == 'E' || c == '+' || c == '-') {
          decimal = true;
        } else if (c < '0' || c > '9') {
          break;
        }
        pos++;
      }
      String number = text.substring(start, pos);
      if (number.isEmpty() || number.equals("-")) {
        throw error("Expected a value");
      }
      return toNumber(number, decimal);
    }

    private Object toNumber(String number, boolean decimal) {
      try {
        if (!decimal) {
          return Long.parseLong(number);
        }
        return Double.parseDouble(number);
      } catch (NumberFormatException e) {
        try {
          return Double.parseDouble(number);
        } catch (NumberFormatException again) {
          throw error("Invalid number " + number);
        }
      }
    }

    void skipWhitespace() {
      while (pos < text.length()) {
        char c = text.charAt(pos);
        if (c != ' ' && c != '\n' && c != '\r' && c != '\t') {
          return;
        }
        pos++;
      }
    }

    boolean atEnd() {
      return pos >= text.length();
    }

    private char peek() {
      if (atEnd()) {
        throw error("Unexpected end of JSON");
      }
      return text.charAt(pos);
    }

    private char next() {
      char c = peek();
      pos++;
      return c;
    }

    private void expect(char expected) {
      if (next() != expected) {
        throw error("Expected '" + expected + "'");
      }
    }

    JsonException error(String message) {
      return new JsonException(message + " at character " + (pos + 1));
    }
  }

  /** Serializer with optional two-space indentation. */
  private static final class Writer {
    private final StringBuilder out;
    private final boolean pretty;

    Writer(StringBuilder out, boolean pretty) {
      this.out = out;
      this.pretty = pretty;
    }

    void value(Object value, int indent) {
      if (value == null) {
        out.append("null");
      } else if (value instanceof String text) {
        string(text);
      } else if (value instanceof Boolean flag) {
        out.append(flag.booleanValue());
      } else if (value instanceof Number number) {
        number(number);
      } else if (value instanceof Map<?, ?> map) {
        object(map, indent);
      } else if (value instanceof Collection<?> items) {
        array(items, indent);
      } else if (value instanceof Object[] items) {
        array(Arrays.asList(items), indent);
      } else {
        string(value.toString());
      }
    }

    private void number(Number number) {
      if (number instanceof Double || number instanceof Float) {
        double d = number.doubleValue();
        if (!Double.isFinite(d)) {
          out.append("null");
        } else if (d == Math.rint(d) && Math.abs(d) < 1e15) {
          out.append((long) d);
        } else {
          out.append(d);
        }
      } else {
        out.append(number);
      }
    }

    private void object(Map<?, ?> map, int indent) {
      if (map.isEmpty()) {
        out.append("{}");
        return;
      }
      out.append('{');
      boolean first = true;
      for (Map.Entry<?, ?> entry : map.entrySet()) {
        if (!first) {
          out.append(',');
        }
        first = false;
        newline(indent + 1);
        string(String.valueOf(entry.getKey()));
        out.append(pretty ? ": " : ":");
        value(entry.getValue(), indent + 1);
      }
      newline(indent);
      out.append('}');
    }

    private void array(Collection<?> items, int indent) {
      if (items.isEmpty()) {
        out.append("[]");
        return;
      }
      out.append('[');
      boolean first = true;
      for (Object item : items) {
        if (!first) {
          out.append(',');
        }
        first = false;
        newline(indent + 1);
        value(item, indent + 1);
      }
      newline(indent);
      out.append(']');
    }

    private void newline(int indent) {
      if (pretty) {
        out.append('\n').append("  ".repeat(indent));
      }
    }

    private void string(String text) {
      out.append('"');
      for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        switch (c) {
          case '"' -> out.append("\\\"");
          case '\\' -> out.append("\\\\");
          case '\n' -> out.append("\\n");
          case '\r' -> out.append("\\r");
          case '\t' -> out.append("\\t");
          case '\b' -> out.append("\\b");
          case '\f' -> out.append("\\f");
          default -> appendChar(c);
        }
      }
      out.append('"');
    }

    private void appendChar(char c) {
      if (c < 0x20 || c == ' ' || c == ' ') {
        out.append(String.format("\\u%04x", (int) c));
      } else {
        out.append(c);
      }
    }
  }
}
