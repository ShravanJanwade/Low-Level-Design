package dailygrind.payments;

import java.util.Objects;

/** Takes payments and refunds through whichever provider the shop has signed up with. */
public final class PaymentDesk {
    private final PaymentProvider provider;

    public PaymentDesk(PaymentProvider provider) {
        this.provider = Objects.requireNonNull(provider, "provider");
    }

    public String pay(String accountId, long amountCents) {
        if (!provider.validator().isValid(accountId)) {
            throw new IllegalArgumentException("Not a valid account for this provider: " + accountId);
        }
        return provider.client().charge(accountId, amountCents);
    }

    public String refund(String transactionId, long amountCents) {
        return provider.refunder().refund(transactionId, amountCents);
    }
}
