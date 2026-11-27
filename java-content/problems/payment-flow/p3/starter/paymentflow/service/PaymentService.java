package paymentflow.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import paymentflow.exception.PaymentNotFoundException;
import paymentflow.gateway.PaymentGateway;
import paymentflow.gateway.PaymentRouter;
import paymentflow.model.GatewayResult;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.state.AuthorizedState;
import paymentflow.state.DeclinedState;
import paymentflow.state.PaymentState;

/**
 * Takes payments through authorize, capture and refund across several providers: the router picks a
 * provider for each new payment, and every later call goes to that same provider.
 */
public final class PaymentService {
    private final Map<String, PaymentGateway> gateways;
    private final PaymentRouter router;
    private final Map<String, Payment> paymentById = new HashMap<>();
    private final Map<String, Integer> refundCountById = new HashMap<>();
    private long nextPaymentNumber = 1;

    public PaymentService(Map<String, PaymentGateway> gateways, PaymentRouter router) {
        this.gateways = Map.copyOf(Objects.requireNonNull(gateways, "gateways"));
        if (this.gateways.isEmpty()) {
            throw new IllegalArgumentException("A payment service needs at least one gateway");
        }
        this.router = Objects.requireNonNull(router, "router");
    }

    /** Asks the routed provider to hold the money and records the payment, AUTHORIZED or DECLINED. */
    public Payment authorize(PaymentRequest request) {
        Objects.requireNonNull(request, "request");
        String provider = router.providerFor(request);
        PaymentGateway gateway = gateway(provider);
        String paymentId = "P" + nextPaymentNumber++;
        GatewayResult result = gateway.authorize(paymentId, request);
        PaymentState state = result.approved()
                ? new AuthorizedState(result.holdReference(), request.amountCents())
                : new DeclinedState(result.declineReason());
        return save(new Payment(paymentId, request, provider, state));
    }

    /** Part 3: the same, safe to retry: a repeat of the key and request returns the first payment. */
    public Payment authorize(String idempotencyKey, PaymentRequest request) {
        throw new UnsupportedOperationException(
                "Part 3: record the payment as PENDING under the key before asking the provider, and answer repeats from it");
    }

    /** Collects some or all of the money an authorized payment holds, at its own provider. */
    public Payment capture(String paymentId, long amountCents) {
        Payment payment = payment(paymentId);
        PaymentState next = payment.state().capture(amountCents);
        gateway(payment.provider()).capture(payment.state().holdReference(), amountCents);
        return save(payment.moveTo(next));
    }

    /** Gives back part of what a captured payment collected, at its own provider. */
    public Payment refund(String paymentId, long amountCents) {
        Payment payment = payment(paymentId);
        PaymentState next = payment.state().refund(amountCents);
        int refundNumber = refundCountById.merge(paymentId, 1, Integer::sum);
        gateway(payment.provider())
                .refund(payment.state().holdReference(), paymentId + "-R" + refundNumber, amountCents);
        return save(payment.moveTo(next));
    }

    /** The payment with this id, as it stands now. */
    public Payment payment(String paymentId) {
        Objects.requireNonNull(paymentId, "paymentId");
        Payment payment = paymentById.get(paymentId);
        if (payment == null) {
            throw new PaymentNotFoundException(paymentId);
        }
        return payment;
    }

    private PaymentGateway gateway(String provider) {
        PaymentGateway gateway = gateways.get(provider);
        if (gateway == null) {
            throw new IllegalStateException("No gateway is registered for the provider " + provider);
        }
        return gateway;
    }

    private Payment save(Payment payment) {
        paymentById.put(payment.id(), payment);
        return payment;
    }
}
