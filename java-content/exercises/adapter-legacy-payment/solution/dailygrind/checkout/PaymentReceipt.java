package dailygrind.checkout;

import java.util.Objects;

/** Proof of an approved payment: the provider's reference and the amount charged. */
public record PaymentReceipt(String reference, long amountCents) {
    public PaymentReceipt {
        Objects.requireNonNull(reference, "reference");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("a receipt is for a positive amount");
        }
    }
}
