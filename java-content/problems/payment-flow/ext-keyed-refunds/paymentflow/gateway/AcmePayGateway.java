package paymentflow.gateway;

import java.util.Objects;
import java.util.function.Supplier;
import paymentflow.exception.GatewayTimeoutException;
import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.AcmeResponse;
import paymentflow.thirdparty.AcmeTimeoutException;

/** Adapts AcmePay's library to PaymentGateway: amounts stay in cents, statuses become results, timeouts become ours. */
public final class AcmePayGateway implements PaymentGateway {
    private static final String PROVIDER = "AcmePay";
    private static final String APPROVED = "APPROVED";
    private static final String OK = "OK";

    private final AcmePayApi acme;

    public AcmePayGateway(AcmePayApi acme) {
        this.acme = Objects.requireNonNull(acme, "acme");
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        AcmeResponse response = call(() -> acme.hold(reference, request.card(), request.amountCents()));
        return APPROVED.equals(response.status())
                ? GatewayResult.approved(response.holdId())
                : GatewayResult.declined(response.message());
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        requireOk(call(() -> acme.settle(holdReference, amountCents)));
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        requireOk(call(() -> acme.giveBack(holdReference, refundReference, amountCents)));
    }

    /** Makes one call to AcmePay, turning its timeout into the gateway's own. */
    private static AcmeResponse call(Supplier<AcmeResponse> request) {
        try {
            return request.get();
        } catch (AcmeTimeoutException timeout) {
            throw new GatewayTimeoutException(PROVIDER, timeout);
        }
    }

    private static void requireOk(AcmeResponse response) {
        if (!OK.equals(response.status())) {
            throw new IllegalStateException("AcmePay refused the call: " + response.message());
        }
    }
}
