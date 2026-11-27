package paymentflow.service;

import paymentflow.gateway.PaymentGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;

/** Takes payments through authorize, capture and refund with one provider. */
public final class PaymentService {

    public PaymentService(PaymentGateway gateway) {
        throw new UnsupportedOperationException("Part 1: keep the gateway and start with no payments");
    }

    /** Asks the provider to hold the money and records the payment, AUTHORIZED or DECLINED. */
    public Payment authorize(PaymentRequest request) {
        throw new UnsupportedOperationException(
                "Part 1: give the payment the next id, ask the gateway to hold the money and record the answer");
    }

    /** Collects some or all of the money an authorized payment holds. */
    public Payment capture(String paymentId, long amountCents) {
        throw new UnsupportedOperationException("Part 1: capture up to the authorized amount, once");
    }

    /** Gives back part of what a captured payment collected. */
    public Payment refund(String paymentId, long amountCents) {
        throw new UnsupportedOperationException("Part 1: refund up to what is left of the captured amount");
    }

    /** The payment with this id, as it stands now. */
    public Payment payment(String paymentId) {
        throw new UnsupportedOperationException("Part 1: find the payment, or throw PaymentNotFoundException");
    }
}
