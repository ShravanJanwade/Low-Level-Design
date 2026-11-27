package dailygrind.checkout;

import java.util.Objects;

/** Gives money back for a returned order, through whatever PaymentGateway it is given. */
public class RefundDesk {
    private final PaymentGateway gateway;

    public RefundDesk(PaymentGateway gateway) {
        this.gateway = Objects.requireNonNull(gateway, "gateway");
    }

    public String refund(String reference, long cents) {
        gateway.refund(reference, cents);
        return "REFUNDED " + cents + " (" + reference + ")";
    }
}
