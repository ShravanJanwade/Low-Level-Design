package dailygrind.tips;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

/** The tip jar: tills add tips, and the manager waits until there is enough to share out. */
public final class TipJar {
    private final Lock lock = new ReentrantLock();
    private final Condition enough = lock.newCondition();
    private long cents; // guarded by lock

    /** Adds a tip and wakes the manager. */
    public void add(long tip) {
        lock.lock();
        if (tip <= 0) {
            throw new IllegalArgumentException("A tip must be positive");
        }
        cents += tip;
        enough.signalAll();
        lock.unlock();
    }

    /** Adds a tip, unless the jar stays busy for more than 10 ms. */
    public boolean tryAdd(long tip) throws InterruptedException {
        lock.tryLock(10, TimeUnit.MILLISECONDS);
        try {
            cents += tip;
            return true;
        } finally {
            lock.unlock();
        }
    }

    /** Waits until the jar holds at least the given amount, then empties it. */
    public long shareOut(long atLeast) throws InterruptedException {
        lock.lock();
        try {
            if (cents < atLeast) {
                enough.await();
            }
            long share = cents;
            cents = 0;
            return share;
        } finally {
            lock.unlock();
        }
    }
}
