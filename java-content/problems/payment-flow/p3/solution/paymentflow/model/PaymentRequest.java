package paymentflow.model;

import java.util.Currency;
import java.util.Objects;

/** What a shop asks to be paid: an order, an amount in cents, the currency and the card. */
public record PaymentRequest(String orderId, long amountCents, Currency currency, String card) {
    public PaymentRequest {
        Objects.requireNonNull(orderId, "orderId");
        Objects.requireNonNull(currency, "currency");
        Objects.requireNonNull(card, "card");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("A payment must be for a positive amount, got " + amountCents);
        }
    }
}
