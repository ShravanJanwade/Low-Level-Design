package dailygrind.checkout;

import java.util.Objects;

/** Takes payment for an order through whatever PaymentProcessor it is given. */
public final class Checkout {
    private final PaymentProcessor processor;

    public Checkout(PaymentProcessor processor) {
        this.processor = Objects.requireNonNull(processor, "processor");
    }

    public String pay(String cardToken, long totalCents) {
        try {
            PaymentReceipt receipt = processor.charge(cardToken, totalCents);
            return "Paid " + receipt.amountCents() + " cents, reference " + receipt.reference();
        } catch (PaymentDeclinedException e) {
            return "Declined: " + e.getMessage();
        }
    }
}
