package dailygrind.ordering;

import java.util.Objects;

/** Charges cards and hands back a receipt number. */
public final class PaymentGateway {
    private int nextReceipt = 1;

    public String charge(String customer, long cents) {
        Objects.requireNonNull(customer, "customer");
        if (cents <= 0) {
            throw new IllegalArgumentException("amount must be positive");
        }
        return "R-" + nextReceipt++;
    }
}
