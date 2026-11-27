package dailygrind.till;

/** A gift card linked to a customer. Anyone holding it can read or reset the balance. */
public class GiftCard {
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
