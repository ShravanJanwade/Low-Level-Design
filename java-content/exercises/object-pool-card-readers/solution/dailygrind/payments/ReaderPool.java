package dailygrind.payments;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/** Lends the café's card readers to tills: one till per reader, and never more readers than it has. */
public final class ReaderPool {
    private final Semaphore permits;
    private final Deque<CardReader> idle = new ArrayDeque<>(); // guarded by this
    private final Set<CardReader> leased = new HashSet<>(); // guarded by this

    public ReaderPool(List<CardReader> readers) {
        Set<CardReader> distinct = Set.copyOf(readers);
        if (distinct.isEmpty() || distinct.size() != readers.size()) {
            throw new IllegalArgumentException("a pool needs at least one reader, each listed once");
        }
        idle.addAll(readers);
        this.permits = new Semaphore(readers.size(), true);
    }

    /** Waits until a reader is free, then lends it out. */
    public CardReader lease() throws InterruptedException {
        permits.acquire();
        return take();
    }

    /** Waits at most the given time for a free reader; empty if none came free. */
    public Optional<CardReader> tryLease(long timeout, TimeUnit unit) throws InterruptedException {
        if (!permits.tryAcquire(timeout, unit)) {
            return Optional.empty();
        }
        return Optional.of(take());
    }

    /** Takes a reader back so the next till can use it. */
    public void giveBack(CardReader reader) {
        Objects.requireNonNull(reader, "reader");
        synchronized (this) {
            if (!leased.remove(reader)) {
                throw new IllegalArgumentException(reader + " is not out on lease from this pool");
            }
            idle.addFirst(reader);
        }
        permits.release();
    }

    /** How many readers are on the shelf right now. */
    public synchronized int available() {
        return idle.size();
    }

    private synchronized CardReader take() {
        CardReader reader = idle.removeFirst();
        leased.add(reader);
        return reader;
    }
}
