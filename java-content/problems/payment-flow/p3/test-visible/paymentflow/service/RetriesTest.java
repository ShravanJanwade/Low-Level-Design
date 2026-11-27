package paymentflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Currency;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.exception.GatewayTimeoutException;
import paymentflow.exception.IdempotencyKeyReusedException;
import paymentflow.gateway.AcmePayGateway;
import paymentflow.gateway.CurrencyRouter;
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.gateway.RetryingGateway;
import paymentflow.gateway.SimulatedGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.model.PaymentStatus;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.ExampleBankApi;

@DisplayName("PaymentService with keys and retries, part 3")
class RetriesTest {
    private static final Currency USD = Currency.getInstance("USD");
    private static final Currency EUR = Currency.getInstance("EUR");

    private final AcmePayApi acme = new AcmePayApi();
    private final ExampleBankApi bank = new ExampleBankApi();
    private final PaymentService payments = new PaymentService(
            Map.of("acmepay", new RetryingGateway(new AcmePayGateway(acme), 3),
                    "examplebank", new RetryingGateway(new ExampleBankGateway(bank), 3)),
            new CurrencyRouter(Map.of(EUR, "examplebank"), "acmepay"));

    @Test
    @DisplayName("a retried authorization with the same key returns the same payment and holds the money once")
    void sameKeySamePayment() {
        PaymentRequest request = request(USD, 2000);
        Payment first = payments.authorize("order-1", request);

        Payment again = payments.authorize("order-1", request);

        assertEquals(first, again);
        assertEquals(List.of("hold 2000 for P1 as ACME-1"), acme.moves());
    }

    @Test
    @DisplayName("a key used again for a different payment is refused, and nothing changes")
    void keyReusedForAnotherPayment() {
        payments.authorize("order-1", request(USD, 2000));

        assertThrows(IdempotencyKeyReusedException.class, () -> payments.authorize("order-1", request(USD, 2500)));
        assertEquals(List.of("hold 2000 for P1 as ACME-1"), acme.moves());
    }

    @Test
    @DisplayName("a provider that times out after holding the money is asked again, and the money is held once")
    void timeoutAfterTheWork() {
        acme.timeOutNext(1, true);

        Payment payment = payments.authorize("order-1", request(USD, 2000));

        assertEquals(PaymentStatus.AUTHORIZED, payment.status());
        assertEquals(List.of("hold 2000 for P1 as ACME-1"), acme.moves());
    }

    @Test
    @DisplayName("when every attempt times out, the payment stays PENDING, and the same key finishes it later")
    void pendingThenFinished() {
        bank.timeOutNext(3, false);
        assertThrows(GatewayTimeoutException.class, () -> payments.authorize("order-1", request(EUR, 3500)));
        assertEquals(PaymentStatus.PENDING, payments.payment("P1").status());

        Payment finished = payments.authorize("order-1", request(EUR, 3500));

        assertEquals("P1", finished.id());
        assertEquals(PaymentStatus.AUTHORIZED, finished.status());
        assertEquals(List.of("reserve 35.00 EUR for P1 as EB-1"), bank.moves());
    }

    @Test
    @DisplayName("a decline comes back at once and is never retried")
    void declinesAreNotRetried() {
        SimulatedGateway simulated = new SimulatedGateway();
        PaymentService single = new PaymentService(Map.of("simulated", new RetryingGateway(simulated, 3)), r -> "simulated");

        Payment payment = single.authorize("order-1", new PaymentRequest("A-1", 900, USD, SimulatedGateway.DECLINED_CARD));

        assertEquals(PaymentStatus.DECLINED, payment.status());
        assertEquals(List.of("authorize P1 900"), simulated.calls());
    }

    private static PaymentRequest request(Currency currency, long amountCents) {
        return new PaymentRequest("C-300", amountCents, currency, "card-ok");
    }
}
