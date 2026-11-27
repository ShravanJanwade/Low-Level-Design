package dailygrind.terminal;

import java.util.Objects;

/** The bank has not answered yet. Only a pending payment has a reference to check later. */
public record Pending(long amountCents, String reference) implements PaymentResult {
    public Pending {
        if (amountCents < 0) {
            throw new IllegalArgumentException("amountCents must not be negative");
        }
        Objects.requireNonNull(reference, "reference");
    }

    @Override
    public boolean canBrew() {
        return false;
    }
}
