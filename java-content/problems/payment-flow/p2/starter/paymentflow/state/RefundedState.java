package paymentflow.state;

import java.util.Objects;
import paymentflow.model.PaymentStatus;

/** Everything captured has been given back; nothing more can happen. */
public record RefundedState(String holdReference, long capturedCents) implements PaymentState {
    public RefundedState {
        Objects.requireNonNull(holdReference, "holdReference");
    }

    @Override
    public PaymentStatus status() {
        return PaymentStatus.REFUNDED;
    }

    @Override
    public long refundedCents() {
        return capturedCents;
    }
}
