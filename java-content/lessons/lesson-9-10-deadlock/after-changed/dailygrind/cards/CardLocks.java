package dailygrind.cards;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

/** The one place that locks two gift cards: lower card number first, giving up if one stays busy. */
final class CardLocks {
    private static final long WAIT_MILLIS = 1_000;

    private CardLocks() {}

    /** Runs the action while holding both cards' locks, or throws CardsBusyException. */
    static void withBoth(GiftCard a, GiftCard b, Runnable action) {
        ReentrantLock first = (a.number() < b.number() ? a : b).lock();
        ReentrantLock second = (a.number() < b.number() ? b : a).lock();
        if (!tryLock(first)) {
            throw new CardsBusyException();
        }
        try {
            if (!tryLock(second)) {
                throw new CardsBusyException();
            }
            try {
                action.run();
            } finally {
                second.unlock();
            }
        } finally {
            first.unlock();
        }
    }

    private static boolean tryLock(ReentrantLock lock) {
        try {
            return lock.tryLock(WAIT_MILLIS, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }
}
