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

    /** Opens a transaction, nested inside any transaction already open. */
    public void begin() {
        throw new UnsupportedOperationException(
                "Part 2: open a transaction on top of any that are open");
    }

    /** Ends the innermost transaction and keeps its changes, in its parent if it has one. */
    public void commit() {
        throw new UnsupportedOperationException(
                "Part 2: close the innermost transaction and keep its changes");
    }

    /** Ends the innermost transaction and puts back every key it changed. */
    public void rollback() {
        throw new UnsupportedOperationException(
                "Part 2: close the innermost transaction and undo its changes");
    }

    /** How many transactions are open. */
    public int depth() {
        throw new UnsupportedOperationException("Part 2: count the open transactions");
    }
}
