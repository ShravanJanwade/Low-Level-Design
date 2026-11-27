package dailygrind.downloads;

/**
 * The supplier's photo server. It refuses more than a few requests at once, so callers must limit
 * themselves.
 */
@FunctionalInterface
public interface PhotoServer {
    byte[] fetch(String name);
}
