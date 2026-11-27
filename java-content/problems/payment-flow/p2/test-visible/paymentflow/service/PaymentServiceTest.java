package paymentflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Currency;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.exception.InvalidPaymentStateException;
import paymentflow.gateway.SimulatedGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.model.PaymentStatus;

@DisplayName("PaymentService, part 1")
class PaymentServiceTest {
    private static final Currency USD = Currency.getInstance("USD");

    private final SimulatedGateway gateway = new SimulatedGateway();
    private final PaymentService payments = new PaymentService(Map.of("simulated", gateway), request -> "simulated");

    @Test
    @DisplayName("an approved card gives an AUTHORIZED payment, held at the gateway under its payment id")
    void authorize() {
        Payment payment = payments.authorize(request(2000, "card-ok"));

        assertEquals("P1", payment.id());
        assertEquals(PaymentStatus.AUTHORIZED, payment.status());
        assertEquals(List.of("authorize P1 2000"), gateway.calls());
    }

    @Test
    @DisplayName("a declined card is recorded as DECLINED with the provider's reason")
    void declined() {
        Payment payment = payments.authorize(request(2000, SimulatedGateway.DECLINED_CARD));

        assertEquals(PaymentStatus.DECLINED, payment.status());
        assertEquals(Optional.of("insufficient funds"), payment.declineReason());
    }

    @Test
    @DisplayName("capturing an authorized payment collects the money from its hold")
    void capture() {
        Payment payment = payments.authorize(request(2000, "card-ok"));

        Payment captured = payments.capture(payment.id(), 2000);

        assertEquals(PaymentStatus.CAPTURED, captured.status());
        assertEquals(2000, captured.capturedCents());
        assertEquals("capture H1 2000", gateway.calls().get(1));
    }

    @Test
    @DisplayName("a capture can take less than was authorized")
    void partialCapture() {
        Payment payment = payments.authorize(request(2000, "card-ok"));

        assertEquals(1500, payments.capture(payment.id(), 1500).capturedCents());
    }

    @Test
    @DisplayName("a partial refund keeps the payment CAPTURED")
    void partialRefund() {
        Payment payment = captured(2000);

        Payment refunded = payments.refund(payment.id(), 500);

        assertEquals(PaymentStatus.CAPTURED, refunded.status());
        assertEquals(500, refunded.refundedCents());
    }

    @Test
    @DisplayName("refunding everything captured makes the payment REFUNDED")
    void fullRefund() {
        Payment payment = captured(2000);
        payments.refund(payment.id(), 500);

        Payment refunded = payments.refund(payment.id(), 1500);

        assertEquals(PaymentStatus.REFUNDED, refunded.status());
        assertEquals(2000, refunded.refundedCents());
    }

    @Test
    @DisplayName("a declined payment cannot be captured")
    void declinedCannotBeCaptured() {
        Payment payment = payments.authorize(request(2000, SimulatedGateway.DECLINED_CARD));

        assertThrows(InvalidPaymentStateException.class, () -> payments.capture(payment.id(), 2000));
    }

    @Test
    @DisplayName("payment returns a payment as it stands now")
    void lookup() {
        Payment payment = payments.authorize(request(2000, "card-ok"));
        payments.capture(payment.id(), 1200);

        assertEquals(PaymentStatus.CAPTURED, payments.payment(payment.id()).status());
    }

    private Payment captured(long amountCents) {
        Payment payment = payments.authorize(request(amountCents, "card-ok"));
        return payments.capture(payment.id(), amountCents);
    }

    private static PaymentRequest request(long amountCents, String card) {
        return new PaymentRequest("A-100", amountCents, USD, card);
    }
}
