package dailygrind.terminal;

import java.util.Objects;

/** The bank took the money. Only an approved payment has a receipt id. */
public record Approved(long amountCents, String receiptId) implements PaymentResult {
    public Approved {
        if (amountCents < 0) {
            throw new IllegalArgumentException("amountCents must not be negative");
        }
        Objects.requireNonNull(receiptId, "receiptId");
    }

    @Override
    public boolean canBrew() {
        return true;
    }
}
