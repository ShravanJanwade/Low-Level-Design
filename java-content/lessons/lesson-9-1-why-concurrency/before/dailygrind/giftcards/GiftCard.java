package dailygrind.giftcards;

/** A prepaid card that a whole family can pay with. */
public final class GiftCard {
    private long balanceCents;

    public GiftCard(long balanceCents) {
        if (balanceCents <= 0) {
            throw new IllegalArgumentException("A card needs a positive balance");
        }
        this.balanceCents = balanceCents;
    }

    /** Takes the payment if the balance covers it. */
    public boolean pay(long amountCents) {
        if (amountCents > balanceCents) {
            return false;
        }
        balanceCents -= amountCents;
        return true;
    }

    public long balanceCents() {
        return balanceCents;
    }
}
