package vendingmachine.strategy;

import java.util.Objects;
import vendingmachine.exception.PaymentDeclinedException;

/** A stored-value card: it pays from its balance and declines a price it cannot cover. */
public final class PrepaidCard implements PaymentMethod {
    private final String id;
    private long balanceCents;

    public PrepaidCard(String id, long balanceCents) {
        this.id = Objects.requireNonNull(id, "id");
        if (balanceCents < 0) {
            throw new IllegalArgumentException("A card balance cannot be negative, got " + balanceCents);
        }
        this.balanceCents = balanceCents;
    }

    @Override
    public void charge(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("A charge must be positive, got " + cents);
        }
        if (cents > balanceCents) {
            throw new PaymentDeclinedException("Card " + id + " has " + balanceCents + " cents, not " + cents);
        }
        balanceCents -= cents;
    }

    /** The cents left on the card. */
    public long balanceCents() {
        return balanceCents;
    }
}
