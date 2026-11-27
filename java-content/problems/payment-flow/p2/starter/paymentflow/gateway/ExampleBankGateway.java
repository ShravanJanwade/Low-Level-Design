package paymentflow.gateway;

import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.ExampleBankApi;

/** Adapts Example Bank's library to PaymentGateway: cents become decimal strings, and a refusal becomes a decline. */
public final class ExampleBankGateway implements PaymentGateway {

    public ExampleBankGateway(ExampleBankApi bank) {
        throw new UnsupportedOperationException("Part 2: keep the Example Bank library this adapter calls");
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        throw new UnsupportedOperationException(
                "Part 2: reserve a decimal amount at the bank, and turn a CardRefusedException into a decline");
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        throw new UnsupportedOperationException("Part 2: collect the reservation at the bank");
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        throw new UnsupportedOperationException("Part 2: return the money at the bank");
    }
}
