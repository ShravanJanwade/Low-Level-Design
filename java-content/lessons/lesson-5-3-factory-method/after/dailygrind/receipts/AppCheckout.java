package dailygrind.receipts;

import java.util.Objects;

/** App orders get their receipt by email, at the address the customer signed up with. */
public final class AppCheckout extends Checkout {
    private final String email;

    public AppCheckout(String email) {
        this.email = Objects.requireNonNull(email, "email");
    }

    @Override
    protected Receipt createReceipt(long totalCents) {
        return new EmailReceipt(email, totalCents);
    }
}
