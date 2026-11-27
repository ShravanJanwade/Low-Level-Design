package dailygrind.payments;

import java.util.Objects;

/** A Daily Grind prepaid card holding a balance in cents. */
public final class PrepaidCard {
    private final String id;
    private long balanceCents;

    public PrepaidCard(String id, long balanceCents) {
        this.id = Objects.requireNonNull(id, "id");
        this.balanceCents = balanceCents;
    }

    public String id() {
        return id;
    }

    public long balanceCents() {
        return balanceCents;
    }

    /** Returns false when the balance is too low. Nothing makes the caller check. */
    public boolean charge(long amountCents) {
        if (amountCents > balanceCents) {
            return false;
        }
        balanceCents -= amountCents;
        return true;
    }
}
