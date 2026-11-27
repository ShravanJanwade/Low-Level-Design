package dailygrind.cards;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

/** Moves everything left on an old gift card onto another card. */
public final class CardMerger {
    private static final long WAIT_MILLIS = 1_000;

    /** Locks the old card, then the card it merges into, giving up if either stays busy. */
    public void merge(GiftCard old, GiftCard into) {
        if (old == into) {
            throw new IllegalArgumentException("a card cannot merge into itself");
        }
        ReentrantLock first = old.lock();
        ReentrantLock second = into.lock();
        if (!tryLock(first)) {
            throw new CardsBusyException();
        }
        try {
            if (!tryLock(second)) {
                throw new CardsBusyException();
            }
            try {
                long all = old.balanceCents();
                old.withdraw(all);
                into.deposit(all);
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
