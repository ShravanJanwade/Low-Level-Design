package paymentflow.state;

import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentStatus;

/** Recorded before the provider is asked: the money may or may not be held yet, so only an answer can move it on. */
public record PendingState() implements PaymentState {
    @Override
    public PaymentStatus status() {
        return PaymentStatus.PENDING;
    }

    @Override
    public PaymentState answer(GatewayResult result, long amountCents) {
        return result.approved()
                ? new AuthorizedState(result.holdReference(), amountCents)
                : new DeclinedState(result.declineReason());
    }
}
