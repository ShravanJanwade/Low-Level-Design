package dailygrind.giftcards;

/** A Daily Grind gift card. Thread-safe: it takes its own lock around every read and change. */
public final class GiftCard {
    private long balanceCents; // guarded by this

    public GiftCard(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public synchronized void topUp(long cents) {
        balanceCents += cents;
    }

    /** Takes a payment and returns the balance left; the check and the update are one step. */
    public synchronized long pay(long cents) {
        if (balanceCents < cents) {
            throw new InsufficientBalanceException(balanceCents, cents);
        }
        balanceCents -= cents;
        return balanceCents;
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }
}
