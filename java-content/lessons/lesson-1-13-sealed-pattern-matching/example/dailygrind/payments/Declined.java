package dailygrind.payments;

import java.util.Objects;

/** The bank said no. Only a declined payment has a reason. */
public record Declined(long amountCents, DeclineReason reason) implements PaymentResult {
    public Declined {
        Objects.requireNonNull(reason, "reason");
    }

    @Override
    public String nextStep() {
        return switch (reason) {
            case INSUFFICIENT_FUNDS, CARD_EXPIRED -> "Ask for another card";
            case SUSPECTED_FRAUD -> "Ask the customer to call their bank";
        };
    }
}
