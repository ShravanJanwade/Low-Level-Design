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
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.gateway.RetryingGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.ExampleBankApi;

@DisplayName("Refunds with idempotency keys")
class KeyedRefundTest {
    private final ExampleBankApi bank = new ExampleBankApi();
    private final PaymentService payments = new PaymentService(
            Map.of("examplebank", new RetryingGateway(new ExampleBankGateway(bank), 2)), request -> "examplebank");
    private final Payment captured = captured();

    @Test
    @DisplayName("a refund retried with the same key gives the money back once")
    void sameKeyRefundsOnce() {
        payments.refund("refund-1", captured.id(), 1000);

        Payment again = payments.refund("refund-1", captured.id(), 1000);

        assertEquals(1000, again.refundedCents());
        assertEquals(1, bank.moves().stream().filter(move -> move.startsWith("return")).count());
    }

    @Test
    @DisplayName("a refund that timed out is finished by its key, and the bank returns the money once")
    void timedOutRefundIsFinished() {
        bank.timeOutNext(2, true);
        assertThrows(GatewayTimeoutException.class, () -> payments.refund("refund-1", captured.id(), 1000));
        assertEquals(0, payments.payment(captured.id()).refundedCents());

        Payment finished = payments.refund("refund-1", captured.id(), 1000);

        assertEquals(1000, finished.refundedCents());
        assertEquals(List.of("return 10.00 from EB-1 as P1-R1"), bank.moves().subList(2, 3));
        assertEquals(3, bank.moves().size());
    }

    @Test
    @DisplayName("a refund key used again for a different amount is refused")
    void keyReusedForAnotherAmount() {
        payments.refund("refund-1", captured.id(), 1000);

        assertThrows(IdempotencyKeyReusedException.class, () -> payments.refund("refund-1", captured.id(), 500));
    }

    private Payment captured() {
        Payment payment = payments.authorize(new PaymentRequest("B-200", 3500, Currency.getInstance("EUR"), "card-ok"));
        return payments.capture(payment.id(), 3500);
    }
}
