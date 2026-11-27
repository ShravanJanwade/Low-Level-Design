package dailygrind.orders;

/** A loyalty card. It always has exactly one owner, set when that customer issues it. */
public final class LoyaltyCard {
    private final Customer owner;
    private int stamps;

    LoyaltyCard(Customer owner) {
        this.owner = owner;
    }

    public Customer owner() {
        return owner;
    }

    public void stamp() {
        stamps++;
    }

    public int stamps() {
        return stamps;
    }
}
