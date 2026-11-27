package paymentflow.gateway;

import paymentflow.model.PaymentRequest;

/** Chooses which provider authorizes a new payment. Leave this file as it is. */
public interface PaymentRouter {
    /** The name of the provider that should authorize this request. */
    String providerFor(PaymentRequest request);
}
