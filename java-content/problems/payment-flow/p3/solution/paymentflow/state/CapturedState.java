package paymentflow.state;

import java.util.Objects;
import paymentflow.model.PaymentStatus;

/** The money is collected; refunds may give it back, a part at a time. */
public record CapturedState(String holdReference, long capturedCents, long refundedCents) implements PaymentState {
    public CapturedState {
        Objects.requireNonNull(holdReference, "holdReference");
    }

    @Override
    public PaymentStatus status() {
        return PaymentStatus.CAPTURED;
    }

    @Override
    public PaymentState refund(long amountCents) {
        long refundable = capturedCents - refundedCents;
        if (amountCents <= 0 || amountCents > refundable) {
            throw new IllegalArgumentException(
                    "A refund must be between 1 and " + refundable + " cents, got " + amountCents);
        }
        long refunded = refundedCents + amountCents;
        return refunded == capturedCents
                ? new RefundedState(holdReference, capturedCents)
                : new CapturedState(holdReference, capturedCents, refunded);
    }
}
