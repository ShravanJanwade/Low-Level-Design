package dailygrind.cards;

import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;

/** A customer's gift card. Its lock guards the balance; CardLocks takes it for transfers. */
public final class GiftCard {
    private final int number;
    private final String owner;
    private final ReentrantLock lock = new ReentrantLock();
    private long balanceCents; // guarded by lock

    public GiftCard(int number, String owner, long balanceCents) {
        this.number = number;
        this.owner = Objects.requireNonNull(owner, "owner");
        this.balanceCents = balanceCents;
    }

    public int number() {
        return number;
    }

    public String owner() {
        return owner;
    }

    /** The current balance; safe to call from any thread. */
    public long balanceCents() {
        lock.lock();
        try {
            return balanceCents;
        } finally {
            lock.unlock();
        }
    }

    ReentrantLock lock() {
        return lock;
    }

    /** Takes credit off the card, refusing to go below zero. The caller holds the lock. */
    void withdraw(long cents) {
        requireLocked();
        if (cents > balanceCents) {
            throw new IllegalStateException(owner + "'s card has only " + balanceCents + " cents");
        }
        balanceCents -= cents;
    }

    /** Adds credit to the card. The caller holds the lock. */
    void deposit(long cents) {
        requireLocked();
        balanceCents += cents;
    }

    private void requireLocked() {
        if (!lock.isHeldByCurrentThread()) {
            throw new IllegalStateException("lock " + owner + "'s card before changing its balance");
        }
    }
}
