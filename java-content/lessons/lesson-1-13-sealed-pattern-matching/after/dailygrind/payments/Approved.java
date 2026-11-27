package dailygrind.payments;

import java.util.Objects;

/** The bank took the money. Only an approved payment has a receipt id. */
public record Approved(long amountCents, String receiptId) implements PaymentResult {
    public Approved {
        Objects.requireNonNull(receiptId, "receiptId");
    }

    @Override
    public String nextStep() {
        return "Start the drink";
    }
}
