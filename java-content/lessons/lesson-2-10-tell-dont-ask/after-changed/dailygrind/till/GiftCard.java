package dailygrind.till;

/** A gift card linked to a customer. Money only leaves through take. */
public final class GiftCard {
    private long balanceCents;

    public GiftCard(long balanceCents) {
        if (balanceCents < 0) {
            throw new IllegalArgumentException("A gift card cannot start below zero");
        }
        this.balanceCents = balanceCents;
    }

    public long balanceCents() {
        return balanceCents;
    }

    public void take(long amountCents) {
        if (amountCents > balanceCents) {
            throw new IllegalStateException("Only " + balanceCents + " cents on the card");
        }
        balanceCents -= amountCents;
    }
}
