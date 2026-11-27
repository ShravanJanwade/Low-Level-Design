package paymentflow.state;

import java.util.Optional;
import paymentflow.exception.InvalidPaymentStateException;
import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentStatus;

/**
 * Where a payment stands and what it may do next. Each state carries its own data, and each move
 * returns the next state; a move a state does not override is refused.
 */
public interface PaymentState {
    PaymentStatus status();

    /** Applies the provider's answer to an authorization. Only a pending payment is waiting for one. */
    default PaymentState answer(GatewayResult result, long amountCents) {
        throw new InvalidPaymentStateException(status(), "answer");
    }

    /** Collects money from the hold. Only an authorized payment can. */
    default PaymentState capture(long amountCents) {
        throw new InvalidPaymentStateException(status(), "capture");
    }

    /** Gives back part of what was captured. Only a captured payment can. */
    default PaymentState refund(long amountCents) {
        throw new InvalidPaymentStateException(status(), "refund");
    }

    /** The provider's reference for the money it holds; only states that hold money have one. */
    default String holdReference() {
        throw new IllegalStateException("A " + status() + " payment holds no money");
    }

    default long capturedCents() {
        return 0;
    }

    default long refundedCents() {
        return 0;
    }

    default Optional<String> declineReason() {
        return Optional.empty();
    }
}
