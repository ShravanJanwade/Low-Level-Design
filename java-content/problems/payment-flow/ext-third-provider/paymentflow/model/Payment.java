package paymentflow.model;

import java.util.Objects;
import java.util.Optional;
import paymentflow.state.PaymentState;

/** One payment: what the shop asked for, the provider handling it and where it stands; each move makes a new Payment. */
public record Payment(String id, PaymentRequest request, String provider, PaymentState state) {
    public Payment {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(request, "request");
        Objects.requireNonNull(provider, "provider");
        Objects.requireNonNull(state, "state");
    }

    public PaymentStatus status() {
        return state.status();
    }

    public long capturedCents() {
        return state.capturedCents();
    }

    public long refundedCents() {
        return state.refundedCents();
    }

    public Optional<String> declineReason() {
        return state.declineReason();
    }

    /** The same payment in its next state. */
    public Payment moveTo(PaymentState next) {
        return new Payment(id, request, provider, next);
    }
}
