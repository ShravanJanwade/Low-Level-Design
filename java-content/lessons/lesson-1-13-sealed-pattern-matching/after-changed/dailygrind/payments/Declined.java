package dailygrind.payments;

import java.util.Objects;

/** The bank said no. Only a declined payment has a reason. */
public record Declined(long amountCents, String reason) implements PaymentResult {
    public Declined {
        Objects.requireNonNull(reason, "reason");
    }

    @Override
    public String nextStep() {
        return "Ask for another card";
    }
}
