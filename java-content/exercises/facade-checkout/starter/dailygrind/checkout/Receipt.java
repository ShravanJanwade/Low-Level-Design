package dailygrind.checkout;

import java.util.Objects;

/** Proof of a paid order: the payment id, the item and what it cost. */
public record Receipt(String paymentId, String item, long priceCents) {
    public Receipt {
        Objects.requireNonNull(paymentId, "paymentId");
        Objects.requireNonNull(item, "item");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }
}
