package kvstore;

import java.time.Clock;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * An in-memory store of string keys and string values, with nested transactions. Each open
 * transaction saves what the keys it changes held before, so a rollback costs only as much as the
 * changes it undoes, never a copy of the whole store.
 */
public final class KeyValueStore {
    private final Map<String, Entry> entries = new HashMap<>();
    private final Deque<Transaction> transactions = new ArrayDeque<>();

    /** Creates an empty store. */
    public KeyValueStore() {}

    /** Creates an empty store that reads the time from {@code clock}. */
    public KeyValueStore(Clock clock) {
        throw new UnsupportedOperationException(
                "Part 3: keep the clock, and let the no-argument constructor use the system clock");
    }

    /** Sets {@code key} to {@code value}, replacing any value it had. */
    public void set(String key, String value) {
        Objects.requireNonNull(key, "key");
        Entry entry = new Entry(value);
        remember(key);
        entries.put(key, entry);
    }

    /** Sets {@code key} to {@code value} until {@code timeToLive} has passed. */
    public void set(String key, String value, Duration timeToLive) {
        throw new UnsupportedOperationException(
                "Part 3: store the value with an expiry time of now plus timeToLive");
    }

    /** The value of {@code key}, or empty if it has none. */
    public Optional<String> get(String key) {
        Objects.requireNonNull(key, "key");
        return Optional.ofNullable(entries.get(key)).map(Entry::value);
    }

    /** Deletes {@code key}; returns false if it had no value. */
    public boolean delete(String key) {
        Objects.requireNonNull(key, "key");
        if (!entries.containsKey(key)) {
            return false;
        }
        remember(key);
        entries.remove(key);
        return true;
    }

    /** Opens a transaction, nested inside any transaction already open. */
    public void begin() {
        transactions.push(new Transaction());
    }

    /** Ends the innermost transaction and keeps its changes, in its parent if it has one. */
    public void commit() {
        Transaction finished = endInnermost();
        Transaction parent = transactions.peek();
        if (parent != null) {
            finished.mergeInto(parent);
        }
    }

    /** Ends the innermost transaction and puts back every key it changed. */
    public void rollback() {
        endInnermost().undo(entries);
    }

    /** How many transactions are open. */
    public int depth() {
        return transactions.size();
    }

    private Transaction endInnermost() {
        if (transactions.isEmpty()) {
            throw new NoTransactionException();
        }
        return transactions.pop();
    }

    /** Before a key's first change in the innermost transaction, saves what it held. */
    private void remember(String key) {
        Transaction innermost = transactions.peek();
        if (innermost == null) {
            return;
        }
        Entry before = entries.get(key);
        if (before == null) {
            innermost.rememberCreated(key);
        } else {
            innermost.rememberReplaced(key, before);
        }
    }
}
