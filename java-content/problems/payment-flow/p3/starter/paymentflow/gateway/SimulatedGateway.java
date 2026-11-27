package paymentflow.gateway;

import java.util.ArrayList;
import java.util.List;
import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;

/** A provider stand-in: it holds money on any card except DECLINED_CARD and logs every call. Leave this file as it is. */
public final class SimulatedGateway implements PaymentGateway {
    public static final String DECLINED_CARD = "card-declined";

    private final List<String> calls = new ArrayList<>();
    private int nextHold = 1;

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        calls.add("authorize " + reference + " " + request.amountCents());
        if (request.card().equals(DECLINED_CARD)) {
            return GatewayResult.declined("insufficient funds");
        }
        return GatewayResult.approved("H" + nextHold++);
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        calls.add("capture " + holdReference + " " + amountCents);
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        calls.add("refund " + holdReference + " " + refundReference + " " + amountCents);
    }

    /** Every call this gateway has received, oldest first. */
    public List<String> calls() {
        return List.copyOf(calls);
    }
}
