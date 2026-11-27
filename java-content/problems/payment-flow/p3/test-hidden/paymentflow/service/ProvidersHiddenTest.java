package paymentflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Currency;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.gateway.AcmePayGateway;
import paymentflow.gateway.CurrencyRouter;
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.gateway.PaymentGateway;
import paymentflow.gateway.PaymentRouter;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.ExampleBankApi;

@DisplayName("PaymentService with two providers, part 2, hidden cases")
class ProvidersHiddenTest {
    private static final Currency USD = Currency.getInstance("USD");
    private static final Currency EUR = Currency.getInstance("EUR");
    private static final Currency GBP = Currency.getInstance("GBP");

    private final AcmePayApi acme = new AcmePayApi();
    private final ExampleBankApi bank = new ExampleBankApi();
    private final Map<String, PaymentGateway> gateways =
            Map.of("acmepay", new AcmePayGateway(acme), "examplebank", new ExampleBankGateway(bank));
    private final PaymentService payments =
            new PaymentService(gateways, new CurrencyRouter(Map.of(EUR, "examplebank"), "acmepay"));

    @Test
    @DisplayName("a small amount keeps its leading zero at Example Bank")
    void leadingZero() {
        payments.authorize(request(EUR, 5));

        assertEquals(List.of("reserve 0.05 EUR for P1 as EB-1"), bank.moves());
    }

    @Test
    @DisplayName("a currency without a rule goes to the fallback provider")
    void fallbackProvider() {
        assertEquals("acmepay", payments.authorize(request(GBP, 700)).provider());
    }

    @Test
    @DisplayName("a router that names an unknown provider is refused, and no payment id is used up")
    void unknownProvider() {
        PaymentRouter router = request -> request.currency().equals(GBP) ? "nowhere" : "acmepay";
        PaymentService routed = new PaymentService(gateways, router);

        assertThrows(IllegalStateException.class, () -> routed.authorize(request(GBP, 700)));
        assertEquals("P1", routed.authorize(request(USD, 700)).id());
    }

    @Test
    @DisplayName("a service with no gateways is refused")
    void noGateways() {
        assertThrows(IllegalArgumentException.class, () -> new PaymentService(Map.of(), request -> "acmepay"));
    }

    @Test
    @DisplayName("a declined card holds no money at AcmePay")
    void declineHoldsNothing() {
        payments.authorize(new PaymentRequest("A-1", 999, USD, AcmePayApi.DECLINED_CARD));

        assertEquals(List.of(), acme.moves());
    }

    @Test
    @DisplayName("each provider sees the payment id as its reference")
    void paymentIdIsTheReference() {
        payments.authorize(request(USD, 100));
        payments.authorize(request(EUR, 200));

        assertEquals(List.of("hold 100 for P1 as ACME-1"), acme.moves());
        assertEquals(List.of("reserve 2.00 EUR for P2 as EB-1"), bank.moves());
    }

    @Test
    @DisplayName("the currency router copies its rules, so changing the map later reroutes nothing")
    void routerCopiesItsRules() {
        Map<Currency, String> rules = new HashMap<>(Map.of(EUR, "examplebank"));
        CurrencyRouter router = new CurrencyRouter(rules, "acmepay");

        rules.put(EUR, "acmepay");

        assertEquals("examplebank", router.providerFor(request(EUR, 100)));
    }

    private static PaymentRequest request(Currency currency, long amountCents) {
        return new PaymentRequest("B-200", amountCents, currency, "card-ok");
    }
}
