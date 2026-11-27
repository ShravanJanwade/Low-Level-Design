package paymentflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Currency;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.exception.GatewayTimeoutException;
import paymentflow.exception.InvalidPaymentStateException;
import paymentflow.gateway.AcmePayGateway;
import paymentflow.gateway.CurrencyRouter;
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.gateway.PaymentGateway;
import paymentflow.gateway.RetryingGateway;
import paymentflow.gateway.SimulatedGateway;
import paymentflow.model.GatewayResult;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.model.PaymentStatus;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.ExampleBankApi;

@DisplayName("PaymentService with keys and retries, part 3, hidden cases")
class RetriesHiddenTest {
    private static final Currency USD = Currency.getInstance("USD");
    private static final Currency EUR = Currency.getInstance("EUR");

    private final AcmePayApi acme = new AcmePayApi();
    private final ExampleBankApi bank = new ExampleBankApi();
    private final PaymentService payments = new PaymentService(
            Map.of("acmepay", new RetryingGateway(new AcmePayGateway(acme), 3),
                    "examplebank", new RetryingGateway(new ExampleBankGateway(bank), 3)),
            new CurrencyRouter(Map.of(EUR, "examplebank"), "acmepay"));

    @Test
    @DisplayName("a timeout from Example Bank is retried just like one from AcmePay")
    void bankTimeoutIsRetried() {
        bank.timeOutNext(1, true);

        Payment payment = payments.authorize("order-1", request(EUR, 3500));

        assertEquals(PaymentStatus.AUTHORIZED, payment.status());
        assertEquals(List.of("reserve 35.00 EUR for P1 as EB-1"), bank.moves());
    }

    @Test
    @DisplayName("two timeouts before the work still end in one hold on the third attempt")
    void thirdAttemptSucceeds() {
        acme.timeOutNext(2, false);

        assertEquals(PaymentStatus.AUTHORIZED, payments.authorize("order-1", request(USD, 2000)).status());
        assertEquals(List.of("hold 2000 for P1 as ACME-1"), acme.moves());
    }

    @Test
    @DisplayName("RetryingGateway stops after the configured number of attempts")
    void stopsAfterMaxAttempts() {
        AlwaysTimesOut slow = new AlwaysTimesOut();
        RetryingGateway retrying = new RetryingGateway(slow, 3);

        assertThrows(GatewayTimeoutException.class, () -> retrying.capture("H1", 100));
        assertEquals(3, slow.calls);
    }

    @Test
    @DisplayName("captures and refunds that time out are asked again, and the provider moves the money once")
    void captureAndRefundRetries() {
        Payment payment = payments.authorize("order-1", request(USD, 2000));
        acme.timeOutNext(1, true);
        payments.capture(payment.id(), 2000);
        acme.timeOutNext(1, true);

        Payment refunded = payments.refund(payment.id(), 500);

        assertEquals(500, refunded.refundedCents());
        assertEquals(
                List.of("hold 2000 for P1 as ACME-1", "settle 2000 from ACME-1", "give back 500 from ACME-1 as P1-R1"),
                acme.moves());
    }

    @Test
    @DisplayName("a PENDING payment cannot be captured or refunded")
    void pendingCannotMove() {
        acme.timeOutNext(3, false);
        assertThrows(GatewayTimeoutException.class, () -> payments.authorize("order-1", request(USD, 2000)));

        assertThrows(InvalidPaymentStateException.class, () -> payments.capture("P1", 2000));
        assertThrows(InvalidPaymentStateException.class, () -> payments.refund("P1", 500));
    }

    @Test
    @DisplayName("RetryingGateway refuses fewer than one attempt")
    void atLeastOneAttempt() {
        assertThrows(IllegalArgumentException.class, () -> new RetryingGateway(new SimulatedGateway(), 0));
    }

    @Test
    @DisplayName("an authorization without a key is a new payment every time")
    void noKeyNoDeduplication() {
        payments.authorize(request(USD, 2000));
        payments.authorize(request(USD, 2000));

        assertEquals(List.of("hold 2000 for P1 as ACME-1", "hold 2000 for P2 as ACME-2"), acme.moves());
    }

    @Test
    @DisplayName("a key that brought a decline brings back the same decline without asking the provider again")
    void declineIsRemembered() {
        SimulatedGateway simulated = new SimulatedGateway();
        PaymentService single = new PaymentService(Map.of("simulated", simulated), r -> "simulated");
        PaymentRequest declined = new PaymentRequest("A-1", 900, USD, SimulatedGateway.DECLINED_CARD);
        Payment first = single.authorize("order-1", declined);

        assertEquals(first, single.authorize("order-1", declined));
        assertEquals(List.of("authorize P1 900"), simulated.calls());
    }

    @Test
    @DisplayName("without retries, a timeout leaves the payment PENDING until the key is tried again")
    void timeoutWithoutRetries() {
        PaymentService direct = new PaymentService(Map.of("acmepay", new AcmePayGateway(acme)), r -> "acmepay");
        acme.timeOutNext(1, false);
        assertThrows(GatewayTimeoutException.class, () -> direct.authorize("order-1", request(USD, 2000)));
        assertEquals(PaymentStatus.PENDING, direct.payment("P1").status());

        assertEquals(PaymentStatus.AUTHORIZED, direct.authorize("order-1", request(USD, 2000)).status());
    }

    private static PaymentRequest request(Currency currency, long amountCents) {
        return new PaymentRequest("C-300", amountCents, currency, "card-ok");
    }

    /** A provider that never answers in time, counting how often it was asked. */
    private static final class AlwaysTimesOut implements PaymentGateway {
        private int calls;

        @Override
        public GatewayResult authorize(String reference, PaymentRequest request) {
            throw timeout();
        }

        @Override
        public void capture(String holdReference, long amountCents) {
            throw timeout();
        }

        @Override
        public void refund(String holdReference, String refundReference, long amountCents) {
            throw timeout();
        }

        private GatewayTimeoutException timeout() {
            calls++;
            return new GatewayTimeoutException("a slow provider", null);
        }
    }
}
