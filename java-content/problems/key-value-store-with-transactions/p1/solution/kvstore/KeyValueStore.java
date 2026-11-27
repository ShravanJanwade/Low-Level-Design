package kvstore;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** An in-memory store of string keys and string values, with O(1) get, set and delete. */
public final class KeyValueStore {
    private final Map<String, Entry> entries = new HashMap<>();

    /** Sets {@code key} to {@code value}, replacing any value it had. */
    public void set(String key, String value) {
        Objects.requireNonNull(key, "key");
        entries.put(key, new Entry(value));
    }

    /** The value of {@code key}, or empty if it has none. */
    public Optional<String> get(String key) {
        Objects.requireNonNull(key, "key");
        return Optional.ofNullable(entries.get(key)).map(Entry::value);
    }

    /** Deletes {@code key}; returns false if it had no value. */
    public boolean delete(String key) {
        Objects.requireNonNull(key, "key");
        return entries.remove(key) != null;
    }
}
