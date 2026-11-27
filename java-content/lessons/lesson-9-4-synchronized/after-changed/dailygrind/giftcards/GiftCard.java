package dailygrind.giftcards;

import java.util.ArrayList;
import java.util.List;

/** A Daily Grind gift card. Thread-safe: it takes its own lock around every read and change. */
public final class GiftCard {
    private long balanceCents; // guarded by this
    private final List<String> statement = new ArrayList<>(); // guarded by this

    public GiftCard(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public synchronized void topUp(long cents) {
        balanceCents += cents;
        statement.add("top-up " + cents);
    }

    /** Takes a payment and returns the balance left; the check and the update are one step. */
    public synchronized long pay(long cents) {
        if (balanceCents < cents) {
            throw new InsufficientBalanceException(balanceCents, cents);
        }
        balanceCents -= cents;
        statement.add("paid " + cents);
        return balanceCents;
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }

    public synchronized List<String> statement() {
        return List.copyOf(statement);
    }
}
