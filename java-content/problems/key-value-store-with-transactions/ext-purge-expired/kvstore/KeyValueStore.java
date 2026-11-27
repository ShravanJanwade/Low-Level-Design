package kvstore;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.locks.ReentrantLock;

/**
 * An in-memory store of string keys and string values, with nested transactions and a time to live
 * per key. Thread-safe: one lock guards it all, and an open transaction keeps that lock from begin
 * to its last commit or rollback, so other threads never see its unfinished work.
 */
public final class KeyValueStore {
    private final ReentrantLock lock = new ReentrantLock();
    private final Clock clock;
    private final Map<String, Entry> entries = new HashMap<>(); // guarded by lock
    private final Deque<Transaction> transactions = new ArrayDeque<>(); // guarded by lock

    /** Creates an empty store on the system clock. */
    public KeyValueStore() {
        this(Clock.systemUTC());
    }

    /** Creates an empty store that reads the time from {@code clock}. */
    public KeyValueStore(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Sets {@code key} to {@code value}, replacing any value it had, with no time to live. */
    public void set(String key, String value) {
        put(key, new Entry(value));
    }

    /** Sets {@code key} to {@code value} until {@code timeToLive} has passed. */
    public void set(String key, String value, Duration timeToLive) {
        Objects.requireNonNull(timeToLive, "timeToLive");
        if (timeToLive.isZero() || timeToLive.isNegative()) {
            throw new IllegalArgumentException(
                    "timeToLive must be positive, but was " + timeToLive);
        }
        put(key, new Entry(value, clock.instant().plus(timeToLive)));
    }

    /** The live value of {@code key}, or empty if it has none or it has expired. */
    public Optional<String> get(String key) {
        Objects.requireNonNull(key, "key");
        lock.lock();
        try {
            return live(key).map(Entry::value);
        } finally {
            lock.unlock();
        }
    }

    /** Deletes {@code key}; returns false if it had no live value. */
    public boolean delete(String key) {
        Objects.requireNonNull(key, "key");
        lock.lock();
        try {
            if (live(key).isEmpty()) {
                return false;
            }
            remember(key);
            entries.remove(key);
            return true;
        } finally {
            lock.unlock();
        }
    }

    /**
     * Opens a transaction, nested inside any already open. It takes the store's lock and keeps it
     * until the matching commit or rollback, so other threads wait for the transaction to end.
     */
    public void begin() {
        lock.lock();
        transactions.push(new Transaction());
    }

    /** Ends the innermost transaction and keeps its changes, in its parent if it has one. */
    public void commit() {
        lock.lock();
        try {
            Transaction finished = endInnermost();
            Transaction parent = transactions.peek();
            if (parent != null) {
                finished.mergeInto(parent);
            }
        } finally {
            lock.unlock();
        }
    }

    /** Ends the innermost transaction and puts back every key it changed. */
    public void rollback() {
        lock.lock();
        try {
            endInnermost().undo(entries);
        } finally {
            lock.unlock();
        }
    }

    /**
     * Removes every expired key and returns how many it removed. It walks every key, so it is O(n);
     * call it from a scheduled job, not on every request. An open transaction can undo it.
     */
    public int purgeExpired() {
        lock.lock();
        try {
            Instant now = clock.instant();
            List<String> expired =
                    entries.entrySet().stream()
                            .filter(e -> !e.getValue().isLiveAt(now))
                            .map(Map.Entry::getKey)
                            .toList();
            for (String key : expired) {
                remember(key);
                entries.remove(key);
            }
            return expired.size();
        } finally {
            lock.unlock();
        }
    }

    /** How many transactions are open. */
    public int depth() {
        lock.lock();
        try {
            return transactions.size();
        } finally {
            lock.unlock();
        }
    }

    private void put(String key, Entry entry) {
        Objects.requireNonNull(key, "key");
        lock.lock();
        try {
            remember(key);
            entries.put(key, entry);
        } finally {
            lock.unlock();
        }
    }

    /** Pops the innermost transaction and gives back the hold on the lock that its begin took. */
    private Transaction endInnermost() {
        if (transactions.isEmpty()) {
            throw new NoTransactionException();
        }
        Transaction finished = transactions.pop();
        lock.unlock();
        return finished;
    }

    private Optional<Entry> live(String key) {
        return Optional.ofNullable(entries.get(key)).filter(e -> e.isLiveAt(clock.instant()));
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
