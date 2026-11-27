package paymentflow.model;

import java.util.Objects;
import java.util.Optional;

/** One payment: what the shop asked for and where it stands. */
public record Payment(String id, PaymentRequest request) {
    public Payment {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(request, "request");
    }

    /** Part 1: where this payment stands. */
    public PaymentStatus status() {
        throw new UnsupportedOperationException("Part 1: give each payment a status");
    }

    /** Part 1: how much has been collected, in cents. */
    public long capturedCents() {
        throw new UnsupportedOperationException("Part 1: keep the amount captured");
    }

    /** Part 1: how much has been given back, in cents. */
    public long refundedCents() {
        throw new UnsupportedOperationException("Part 1: keep the amount refunded");
    }

    /** Part 1: why the provider refused the card, for a DECLINED payment. */
    public Optional<String> declineReason() {
        throw new UnsupportedOperationException("Part 1: keep the provider's reason for a decline");
    }
}
