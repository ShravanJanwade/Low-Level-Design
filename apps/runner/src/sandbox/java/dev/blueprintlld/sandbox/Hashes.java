package dev.blueprintlld.sandbox;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/** SHA-256 of source text with line endings normalized, so CRLF and LF checkouts hash the same. */
public final class Hashes {
  private Hashes() {}

  /** Replaces CRLF and lone CR with LF. */
  public static String normalizeLineEndings(String text) {
    return text.replace("\r\n", "\n").replace('\r', '\n');
  }

  /** Lowercase hex SHA-256 of the UTF-8 bytes of {@code text} after normalizing line endings. */
  public static String sha256(String text) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      byte[] hash = digest.digest(normalizeLineEndings(text).getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(hash);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 is not available", e);
    }
  }
}
