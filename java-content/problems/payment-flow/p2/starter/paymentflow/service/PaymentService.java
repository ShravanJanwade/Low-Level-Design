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

/** Takes payments through authorize, capture and refund with one provider; each payment's state rules its moves. */
public final class PaymentService {
    private final PaymentGateway gateway;
    private final Map<String, Payment> paymentById = new HashMap<>();
    private final Map<String, Integer> refundCountById = new HashMap<>();
    private long nextPaymentNumber = 1;

    public PaymentService(PaymentGateway gateway) {
        this.gateway = Objects.requireNonNull(gateway, "gateway");
    }

    /** Part 2: a service with several providers, keyed by name, and a router that picks one for each payment. */
    public PaymentService(Map<String, PaymentGateway> gateways, PaymentRouter router) {
        throw new UnsupportedOperationException("Part 2: keep the gateways by provider name and the router");
    }

    /** Asks the provider to hold the money and records the payment, AUTHORIZED or DECLINED. */
    public Payment authorize(PaymentRequest request) {
        Objects.requireNonNull(request, "request");
        String paymentId = "P" + nextPaymentNumber++;
        GatewayResult result = gateway.authorize(paymentId, request);
        PaymentState state = result.approved()
                ? new AuthorizedState(result.holdReference(), request.amountCents())
                : new DeclinedState(result.declineReason());
        return save(new Payment(paymentId, request, state));
    }

    /** Collects some or all of the money an authorized payment holds. */
    public Payment capture(String paymentId, long amountCents) {
        Payment payment = payment(paymentId);
        PaymentState next = payment.state().capture(amountCents);
        gateway.capture(payment.state().holdReference(), amountCents);
        return save(payment.moveTo(next));
    }

    /** Gives back part of what a captured payment collected. */
    public Payment refund(String paymentId, long amountCents) {
        Payment payment = payment(paymentId);
        PaymentState next = payment.state().refund(amountCents);
        int refundNumber = refundCountById.merge(paymentId, 1, Integer::sum);
        gateway.refund(payment.state().holdReference(), paymentId + "-R" + refundNumber, amountCents);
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

    private Payment save(Payment payment) {
        paymentById.put(payment.id(), payment);
        return payment;
    }
}
