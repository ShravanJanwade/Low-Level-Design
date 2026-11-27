package dev.blueprintlld.runner;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Decides which browser origins may call the runner: localhost by default, or a configured list.
 * A listed origin may use {@code *} inside its host, as in {@code https://blueprint-lld-*.vercel.app}
 * for a site's preview deployments; each {@code *} stands for letters, digits and hyphens, never a
 * dot, so a pattern can't stretch to another domain.
 */
final class AllowedOrigins {
  private static final Pattern LOCALHOST =
      Pattern.compile("^https?://(localhost|127\\.0\\.0\\.1|\\[::1\\])(:\\d{1,5})?$");

  private final boolean anyOrigin;
  private final Set<String> listed;
  private final List<Pattern> patterns;

  private AllowedOrigins(boolean anyOrigin, Set<String> listed, List<Pattern> patterns) {
    this.anyOrigin = anyOrigin;
    this.listed = listed;
    this.patterns = patterns;
  }

  /** Parses {@code RUNNER_ALLOWED_ORIGINS}: null means localhost only, {@code *} means any. */
  static AllowedOrigins parse(String setting) {
    if (setting == null || setting.isBlank()) {
      return new AllowedOrigins(false, null, List.of());
    }
    if (setting.trim().equals("*")) {
      return new AllowedOrigins(true, Set.of(), List.of());
    }
    Set<String> origins = new HashSet<>();
    List<Pattern> patterns = new ArrayList<>();
    for (String entry : setting.split(",")) {
      String origin = withoutTrailingSlash(entry.trim());
      if (origin.isEmpty()) {
        continue;
      }
      if (origin.contains("*")) {
        patterns.add(pattern(origin));
      } else {
        origins.add(origin);
      }
    }
    return new AllowedOrigins(false, Set.copyOf(origins), List.copyOf(patterns));
  }

  /** True when a request carrying this {@code Origin} header may proceed. */
  boolean allows(String origin) {
    if (anyOrigin) {
      return true;
    }
    String normalized = withoutTrailingSlash(origin.trim());
    if (listed == null) {
      return LOCALHOST.matcher(normalized).matches();
    }
    if (listed.contains(normalized)) {
      return true;
    }
    for (Pattern pattern : patterns) {
      if (pattern.matcher(normalized).matches()) {
        return true;
      }
    }
    return false;
  }

  private static Pattern pattern(String origin) {
    StringBuilder regex = new StringBuilder("^");
    String[] parts = origin.split("\\*", -1);
    for (int i = 0; i < parts.length; i++) {
      if (i > 0) {
        regex.append("[A-Za-z0-9-]+");
      }
      regex.append(Pattern.quote(parts[i]));
    }
    return Pattern.compile(regex.append('$').toString(), Pattern.CASE_INSENSITIVE);
  }

  private static String withoutTrailingSlash(String origin) {
    return origin.endsWith("/") ? origin.substring(0, origin.length() - 1) : origin;
  }
}
