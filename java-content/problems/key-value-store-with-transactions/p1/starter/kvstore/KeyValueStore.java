package kvstore;

import java.util.Optional;

/**
 * An in-memory store of string keys and string values. Part 1: make get, set and delete work, each
 * in O(1) time.
 */
public final class KeyValueStore {

    /** Sets {@code key} to {@code value}, replacing any value it had. */
    public void set(String key, String value) {
        throw new UnsupportedOperationException("Part 1: store the value under its key");
    }

    /** The value of {@code key}, or empty if it has none. */
    public Optional<String> get(String key) {
        throw new UnsupportedOperationException("Part 1: look the key up");
    }

    /** Deletes {@code key}; returns false if it had no value. */
    public boolean delete(String key) {
        throw new UnsupportedOperationException(
                "Part 1: remove the key, and say whether it was there");
    }
}
