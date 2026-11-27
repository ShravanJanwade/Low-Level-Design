package dailygrind.terminal;

import java.util.Objects;

/** The bank said no. Only a declined payment has a reason. */
public record Declined(long amountCents, String reason) implements PaymentResult {
    public Declined {
        if (amountCents < 0) {
            throw new IllegalArgumentException("amountCents must not be negative");
        }
        Objects.requireNonNull(reason, "reason");
    }

    @Override
    public boolean canBrew() {
        return false;
    }
}
