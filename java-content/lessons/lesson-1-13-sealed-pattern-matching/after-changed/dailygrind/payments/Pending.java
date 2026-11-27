package dailygrind.payments;

import java.util.Objects;

/** The bank has not answered yet. Only a pending payment has a reference to check later. */
public record Pending(long amountCents, String reference) implements PaymentResult {
    public Pending {
        Objects.requireNonNull(reference, "reference");
    }

    @Override
    public String nextStep() {
        return "Wait for the bank";
    }
}
