package paymentflow.gateway;

import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.AcmePayApi;

/** Adapts AcmePay's library to PaymentGateway: amounts stay in cents, and response statuses become results. */
public final class AcmePayGateway implements PaymentGateway {

    public AcmePayGateway(AcmePayApi acme) {
        throw new UnsupportedOperationException("Part 2: keep the AcmePay library this adapter calls");
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        throw new UnsupportedOperationException("Part 2: hold the money at AcmePay and turn its response into a result");
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        throw new UnsupportedOperationException("Part 2: settle the hold at AcmePay");
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        throw new UnsupportedOperationException("Part 2: give the money back at AcmePay");
    }
}
