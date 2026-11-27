package paymentflow.gateway;

import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;

/** Wraps a gateway and asks again, with exactly the same arguments, when the provider times out. */
public final class RetryingGateway implements PaymentGateway {

    public RetryingGateway(PaymentGateway inner, int maxAttempts) {
        throw new UnsupportedOperationException("Part 3: keep the gateway to wrap and the number of attempts");
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        throw new UnsupportedOperationException("Part 3: authorize, asking again while the provider times out");
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        throw new UnsupportedOperationException("Part 3: capture, asking again while the provider times out");
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        throw new UnsupportedOperationException("Part 3: refund, asking again while the provider times out");
    }
}
