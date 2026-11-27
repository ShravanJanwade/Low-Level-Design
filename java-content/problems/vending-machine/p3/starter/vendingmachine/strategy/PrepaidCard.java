package vendingmachine.strategy;

/** A stored-value card: it pays from its balance and declines a price it cannot cover. */
public final class PrepaidCard implements PaymentMethod {

    public PrepaidCard(String id, long balanceCents) {
        throw new UnsupportedOperationException("Part 3: keep the card's id and balance");
    }

    @Override
    public void charge(long cents) {
        throw new UnsupportedOperationException("Part 3: take the cents from the balance, or decline");
    }

    /** The cents left on the card. */
    public long balanceCents() {
        throw new UnsupportedOperationException("Part 3: report the balance");
    }
}
