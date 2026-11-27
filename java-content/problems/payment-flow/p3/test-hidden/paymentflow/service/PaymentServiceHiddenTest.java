package paymentflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Currency;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.exception.InvalidPaymentStateException;
import paymentflow.exception.PaymentNotFoundException;
import paymentflow.gateway.SimulatedGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.model.PaymentStatus;

@DisplayName("PaymentService, part 1, hidden cases")
class PaymentServiceHiddenTest {
    private static final Currency USD = Currency.getInstance("USD");

    private final SimulatedGateway gateway = new SimulatedGateway();
    private final PaymentService payments = new PaymentService(Map.of("simulated", gateway), request -> "simulated");

    @Test
    @DisplayName("payment ids count up, and a declined payment uses one too")
    void idsCountUp() {
        payments.authorize(request(500, SimulatedGateway.DECLINED_CARD));

        assertEquals("P2", payments.authorize(request(700, "card-ok")).id());
    }

    @Test
    @DisplayName("a payment cannot be captured twice")
    void captureTwice() {
        Payment payment = captured(2000);

        assertThrows(InvalidPaymentStateException.class, () -> payments.capture(payment.id(), 2000));
    }

    @Test
    @DisplayName("an authorized payment cannot be refunded before it is captured")
    void refundBeforeCapture() {
        Payment payment = payments.authorize(request(2000, "card-ok"));

        assertThrows(InvalidPaymentStateException.class, () -> payments.refund(payment.id(), 500));
    }

    @Test
    @DisplayName("a declined payment cannot be refunded")
    void refundDeclined() {
        Payment payment = payments.authorize(request(2000, SimulatedGateway.DECLINED_CARD));

        assertThrows(InvalidPaymentStateException.class, () -> payments.refund(payment.id(), 500));
    }

    @Test
    @DisplayName("capturing more than was authorized is refused, and the gateway never hears of it")
    void captureTooMuch() {
        Payment payment = payments.authorize(request(2000, "card-ok"));

        assertThrows(IllegalArgumentException.class, () -> payments.capture(payment.id(), 2001));
        assertEquals(List.of("authorize P1 2000"), gateway.calls());
        assertEquals(PaymentStatus.AUTHORIZED, payments.payment(payment.id()).status());
    }

    @Test
    @DisplayName("refunding more than is left is refused, and nothing changes")
    void refundTooMuch() {
        Payment payment = captured(2000);
        payments.refund(payment.id(), 1500);

        assertThrows(IllegalArgumentException.class, () -> payments.refund(payment.id(), 501));
        assertEquals(1500, payments.payment(payment.id()).refundedCents());
    }

    @Test
    @DisplayName("a zero or negative amount is refused")
    void nonPositiveAmounts() {
        Payment payment = payments.authorize(request(2000, "card-ok"));

        assertThrows(IllegalArgumentException.class, () -> payments.capture(payment.id(), 0));
        payments.capture(payment.id(), 2000);
        assertThrows(IllegalArgumentException.class, () -> payments.refund(payment.id(), -5));
    }

    @Test
    @DisplayName("a fully refunded payment cannot be refunded again")
    void refundAfterFullRefund() {
        Payment payment = captured(2000);
        payments.refund(payment.id(), 2000);

        assertThrows(InvalidPaymentStateException.class, () -> payments.refund(payment.id(), 1));
    }

    @Test
    @DisplayName("an unknown payment id throws PaymentNotFoundException")
    void unknownPayment() {
        assertThrows(PaymentNotFoundException.class, () -> payments.payment("P9"));
        assertThrows(PaymentNotFoundException.class, () -> payments.capture("P9", 100));
        assertThrows(PaymentNotFoundException.class, () -> payments.refund("P9", 100));
    }

    @Test
    @DisplayName("each refund reaches the gateway with a refund reference of its own")
    void refundReferences() {
        Payment payment = captured(2000);

        payments.refund(payment.id(), 500);
        payments.refund(payment.id(), 300);

        List<String> calls = gateway.calls();
        assertEquals(List.of("refund H1 P1-R1 500", "refund H1 P1-R2 300"), calls.subList(2, 4));
    }

    @Test
    @DisplayName("a capture of the whole hold makes the full amount refundable")
    void wholeCaptureIsRefundable() {
        Payment payment = captured(1999);

        assertEquals(PaymentStatus.REFUNDED, payments.refund(payment.id(), 1999).status());
    }

    private Payment captured(long amountCents) {
        Payment payment = payments.authorize(request(amountCents, "card-ok"));
        return payments.capture(payment.id(), amountCents);
    }

    private static PaymentRequest request(long amountCents, String card) {
        return new PaymentRequest("A-100", amountCents, USD, card);
    }
}
