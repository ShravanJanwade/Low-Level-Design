package dailygrind.payments;

import java.util.Objects;

/** A Daily Grind prepaid card holding a balance in cents. */
public final class PrepaidCard {
    private final String id;
    private long balanceCents;

    public PrepaidCard(String id, long balanceCents) {
        this.id = Objects.requireNonNull(id, "id");
        if (balanceCents < 0) {
            throw new IllegalArgumentException("opening balance must not be negative: " + balanceCents);
        }
        this.balanceCents = balanceCents;
    }

    public String id() {
        return id;
    }

    public long balanceCents() {
        return balanceCents;
    }

    /** Takes the amount off the balance, or throws and changes nothing. */
    public void charge(long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amountCents);
        }
        if (amountCents > balanceCents) {
            throw new InsufficientFundsException(balanceCents, amountCents);
        }
        balanceCents -= amountCents;
    }
}
