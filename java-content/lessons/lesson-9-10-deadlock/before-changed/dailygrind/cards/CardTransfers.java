package dailygrind.cards;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

/** Moves credit from one customer's gift card to another's. */
public final class CardTransfers {
    private static final long WAIT_MILLIS = 1_000;

    /** Locks the paying card, then the receiving card, giving up if either stays busy. */
    public void transfer(GiftCard from, GiftCard to, long cents) {
        if (from == to || cents <= 0) {
            throw new IllegalArgumentException("a transfer needs two cards and a positive amount");
        }
        ReentrantLock first = from.lock();
        ReentrantLock second = to.lock();
        if (!tryLock(first)) {
            throw new CardsBusyException();
        }
        try {
            if (!tryLock(second)) {
                throw new CardsBusyException();
            }
            try {
                from.withdraw(cents);
                to.deposit(cents);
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
