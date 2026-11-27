package dailygrind.giftcards;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A Daily Grind gift card, shared by tills and the phone app. Every change takes the card's lock. */
public final class GiftCard {
    private final String number;
    private long balanceCents; // guarded by this
    private final List<String> history = new ArrayList<>(); // guarded by this

    public GiftCard(String number, long balanceCents) {
        this.number = Objects.requireNonNull(number, "number");
        this.balanceCents = balanceCents;
    }

    /** Final and never changed, so reading it needs no lock. */
    public String number() {
        return number;
    }

    /** Adds money to the card. */
    public synchronized void topUp(long cents) {
        requirePositive(cents);
        balanceCents += cents;
        record("top-up " + cents);
    }

    /** Takes a payment and returns the balance left; the check and the update are one step. */
    public synchronized long pay(long cents) {
        requirePositive(cents);
        if (balanceCents < cents) {
            throw new InsufficientBalanceException(balanceCents, cents);
        }
        balanceCents -= cents;
        record("paid " + cents);
        return balanceCents;
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }

    /** A copy, so callers can read it after the lock is released. */
    public synchronized List<String> history() {
        return List.copyOf(history);
    }

    /** Called with the lock already held; taking it again is allowed, because it is reentrant. */
    private synchronized void record(String entry) {
        history.add(entry);
    }

    private static void requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("Amount must be positive: " + cents);
        }
    }
}
