package paymentflow.gateway;

import java.util.Currency;
import java.util.Map;
import java.util.Objects;
import paymentflow.model.PaymentRequest;

/** Routes each payment by its currency, and every currency without a rule to a fallback provider. */
public final class CurrencyRouter implements PaymentRouter {
    private final Map<Currency, String> providerByCurrency;
    private final String fallbackProvider;

    public CurrencyRouter(Map<Currency, String> providerByCurrency, String fallbackProvider) {
        this.providerByCurrency = Map.copyOf(Objects.requireNonNull(providerByCurrency, "providerByCurrency"));
        this.fallbackProvider = Objects.requireNonNull(fallbackProvider, "fallbackProvider");
    }

    @Override
    public String providerFor(PaymentRequest request) {
        return providerByCurrency.getOrDefault(request.currency(), fallbackProvider);
    }
}
