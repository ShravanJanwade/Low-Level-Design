package dailygrind.giftcards;

/** A Daily Grind gift card. Not thread-safe: every caller must lock the card around its reads and writes. */
public final class GiftCard {
    private long balanceCents;

    public GiftCard(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    public long getBalanceCents() {
        return balanceCents;
    }

    public void setBalanceCents(long balanceCents) {
        this.balanceCents = balanceCents;
    }
}
