package dailygrind.payments;

import java.util.Objects;

/** The bank wants the customer to approve the payment in their banking app first. */
public record NeedsVerification(long amountCents, String appLink) implements PaymentResult {
    public NeedsVerification {
        Objects.requireNonNull(appLink, "appLink");
    }

    @Override
    public String nextStep() {
        return "Ask the customer to approve it in their banking app";
    }
}
