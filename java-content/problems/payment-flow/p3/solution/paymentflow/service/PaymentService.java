package paymentflow.service;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import paymentflow.exception.IdempotencyKeyReusedException;
import paymentflow.exception.PaymentNotFoundException;
import paymentflow.gateway.PaymentGateway;
import paymentflow.gateway.PaymentRouter;
import paymentflow.model.GatewayResult;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.model.PaymentStatus;
import paymentflow.state.PaymentState;
import paymentflow.state.PendingState;

/**
 * Takes payments through authorize, capture and refund across several providers, and makes authorizing
 * safe to retry: each payment is recorded PENDING before any provider is asked, and an idempotency key
 * brings back the payment its first call made.
 */
public final class PaymentService {
    private final Map<String, PaymentGateway> gateways;
    private final PaymentRouter router;
    private final Map<String, Payment> paymentById = new HashMap<>();
    private final Map<String, String> paymentIdByKey = new HashMap<>();
    private final Map<String, Integer> refundCountById = new HashMap<>();
    private long nextPaymentNumber = 1;

    public PaymentService(Map<String, PaymentGateway> gateways, PaymentRouter router) {
        this.gateways = Map.copyOf(Objects.requireNonNull(gateways, "gateways"));
        if (this.gateways.isEmpty()) {
            throw new IllegalArgumentException("A payment service needs at least one gateway");
        }
        this.router = Objects.requireNonNull(router, "router");
    }

    /** Asks the routed provider to hold the money. Without a key, every call is a new payment. */
    public Payment authorize(PaymentRequest request) {
        Objects.requireNonNull(request, "request");
        return finish(open(request));
    }

    /** The same, safe to retry: a repeat of the key and request returns the first payment, finishing it if PENDING. */
    public Payment authorize(String idempotencyKey, PaymentRequest request) {
        Objects.requireNonNull(idempotencyKey, "idempotencyKey");
        Objects.requireNonNull(request, "request");
        String paymentId = paymentIdByKey.get(idempotencyKey);
        if (paymentId == null) {
            Payment opened = open(request);
            paymentIdByKey.put(idempotencyKey, opened.id());
            return finish(opened);
        }
        Payment payment = payment(paymentId);
        if (!payment.request().equals(request)) {
            throw new IdempotencyKeyReusedException(idempotencyKey);
        }
        return payment.status() == PaymentStatus.PENDING ? finish(payment) : payment;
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

    /** Records a new payment as PENDING with its routed provider, before any provider hears of it. */
    private Payment open(PaymentRequest request) {
        String provider = router.providerFor(request);
        gateway(provider); // an unknown provider fails here, before a payment id is used up
        return save(new Payment("P" + nextPaymentNumber++, request, provider, new PendingState()));
    }

    /** Asks the provider about a PENDING payment, always under its own id; a timeout leaves it PENDING. */
    private Payment finish(Payment pending) {
        GatewayResult result = gateway(pending.provider()).authorize(pending.id(), pending.request());
        return save(pending.moveTo(pending.state().answer(result, pending.request().amountCents())));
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
