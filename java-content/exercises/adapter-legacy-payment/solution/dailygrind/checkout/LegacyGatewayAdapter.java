package dailygrind.checkout;

import java.math.BigDecimal;
import java.util.Objects;

/** Lets the old LegacyPaymentGateway stand in wherever Checkout expects a PaymentProcessor. */
public final class LegacyGatewayAdapter implements PaymentProcessor {
    private static final String CURRENCY = "USD";

    private final LegacyPaymentGateway gateway;

    public LegacyGatewayAdapter(LegacyPaymentGateway gateway) {
        this.gateway = Objects.requireNonNull(gateway, "gateway");
    }

    @Override
    public PaymentReceipt charge(String cardToken, long amountCents) {
        Objects.requireNonNull(cardToken, "cardToken");
        if (amountCents <= 0) {
            throw new IllegalArgumentException("the amount must be positive");
        }
        int result = gateway.submit(CURRENCY, dollars(amountCents), cardToken);
        return switch (result) {
            case LegacyPaymentGateway.APPROVED ->
                    new PaymentReceipt(gateway.lastReference(), amountCents);
            case LegacyPaymentGateway.DECLINED ->
                    throw new PaymentDeclinedException("card declined");
            case LegacyPaymentGateway.CARD_EXPIRED ->
                    throw new PaymentDeclinedException("card expired");
            default -> throw new IllegalStateException("payment provider error, code " + result);
        };
    }

    /** 450 cents becomes "4.50": two decimals, no grouping, whatever the locale. */
    private static String dollars(long cents) {
        return BigDecimal.valueOf(cents, 2).toPlainString();
    }
}
