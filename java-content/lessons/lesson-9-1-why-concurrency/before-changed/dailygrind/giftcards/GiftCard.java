package dailygrind.giftcards;

/** A prepaid card that a whole family can pay with, from several tills at once. */
public final class GiftCard {
    private long balanceCents; // guarded by this

    public GiftCard(long balanceCents) {
        if (balanceCents <= 0) {
            throw new IllegalArgumentException("A card needs a positive balance");
        }
        this.balanceCents = balanceCents;
    }

    /** Takes the payment if the balance covers it. */
    public synchronized boolean pay(long amountCents) {
        if (amountCents > balanceCents) {
            return false;
        }
        balanceCents -= amountCents;
        return true;
    }

    public synchronized long balanceCents() {
        return balanceCents;
    }
}
