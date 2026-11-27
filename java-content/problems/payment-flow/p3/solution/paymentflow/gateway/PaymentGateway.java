package paymentflow.gateway;

import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;

/** What the payment service needs from a payment provider. Leave this file as it is. */
public interface PaymentGateway {
    /** Asks the provider to hold the amount on the card. The reference is our payment id. */
    GatewayResult authorize(String reference, PaymentRequest request);

    /** Collects money the provider is holding. */
    void capture(String holdReference, long amountCents);

    /** Gives back captured money. The refund reference names this one refund. */
    void refund(String holdReference, String refundReference, long amountCents);
}
