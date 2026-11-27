package paymentflow.gateway;

import java.util.Objects;
import java.util.function.Supplier;
import paymentflow.exception.GatewayTimeoutException;
import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;

/**
 * Wraps a gateway and asks again, with exactly the same arguments, when the provider times out. It is
 * safe only because providers remember each reference and never move money twice for one.
 */
public final class RetryingGateway implements PaymentGateway {
    private final PaymentGateway inner;
    private final int maxAttempts;

    public RetryingGateway(PaymentGateway inner, int maxAttempts) {
        this.inner = Objects.requireNonNull(inner, "inner");
        if (maxAttempts < 1) {
            throw new IllegalArgumentException("A gateway needs at least one attempt, got " + maxAttempts);
        }
        this.maxAttempts = maxAttempts;
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        return withRetries(() -> inner.authorize(reference, request));
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        withRetries(() -> {
            inner.capture(holdReference, amountCents);
            return null;
        });
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        withRetries(() -> {
            inner.refund(holdReference, refundReference, amountCents);
            return null;
        });
    }

    /** Runs the call up to maxAttempts times while it times out; a decline or any other failure ends it at once. */
    private <T> T withRetries(Supplier<T> call) {
        GatewayTimeoutException lastTimeout = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return call.get();
            } catch (GatewayTimeoutException timeout) {
                lastTimeout = timeout;
            }
        }
        throw lastTimeout;
    }
}
