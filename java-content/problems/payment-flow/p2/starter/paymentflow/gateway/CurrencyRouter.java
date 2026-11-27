package paymentflow.gateway;

import java.util.Currency;
import java.util.Map;
import paymentflow.model.PaymentRequest;

/** Routes each payment by its currency, and every currency without a rule to a fallback provider. */
public final class CurrencyRouter implements PaymentRouter {

    public CurrencyRouter(Map<Currency, String> providerByCurrency, String fallbackProvider) {
        throw new UnsupportedOperationException("Part 2: keep the currency rules and the fallback provider");
    }

    @Override
    public String providerFor(PaymentRequest request) {
        throw new UnsupportedOperationException("Part 2: name the provider for this payment's currency");
    }
}
