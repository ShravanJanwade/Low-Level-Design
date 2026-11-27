package dailygrind.checkout;

import java.util.Objects;

/** Takes payment for an order, through whatever PaymentGateway it is given. */
public class Checkout {
    private final PaymentGateway gateway;

    public Checkout(PaymentGateway gateway) {
        this.gateway = Objects.requireNonNull(gateway, "gateway");
    }

    public String pay(long totalCents) {
        if (totalCents <= 0) {
            throw new IllegalArgumentException("Nothing to pay: " + totalCents);
        }
        try {
            return "PAID " + totalCents + " (" + gateway.charge(totalCents) + ")";
        } catch (PaymentDeclinedException e) {
            return "DECLINED: ask for another card";
        }
    }
}
