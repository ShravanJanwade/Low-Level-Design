package paymentflow;

import java.util.Currency;
import paymentflow.exception.InvalidPaymentStateException;
import paymentflow.gateway.SimulatedGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.service.PaymentService;

/** Runs part 1: one payment authorized, captured in part and refunded in two steps, and one declined. */
public final class Main {
    private static final Currency USD = Currency.getInstance("USD");

    public static void main(String[] args) {
        SimulatedGateway gateway = new SimulatedGateway();
        PaymentService payments = new PaymentService(gateway);

        Payment order = payments.authorize(new PaymentRequest("A-100", 2000, USD, "card-ok"));
        show("Authorize " + dollars(2000) + " for order A-100", order);
        Payment declined = payments.authorize(new PaymentRequest("A-101", 500, USD, SimulatedGateway.DECLINED_CARD));
        show("Authorize " + dollars(500) + " for order A-101", declined);

        show("Capture " + dollars(1500) + " of " + order.id(), payments.capture(order.id(), 1500));
        show("Refund " + dollars(500) + " of " + order.id(), payments.refund(order.id(), 500));
        show("Refund " + dollars(1000) + " of " + order.id(), payments.refund(order.id(), 1000));
        try {
            payments.capture(declined.id(), 500);
        } catch (InvalidPaymentStateException refused) {
            System.out.println("Capture " + declined.id() + ": " + refused.getMessage());
        }
        System.out.println("Gateway calls: " + String.join(", ", gateway.calls()));
    }

    private static void show(String action, Payment payment) {
        String detail = payment.declineReason()
                .map(reason -> " (" + reason + ")")
                .orElse(", captured " + dollars(payment.capturedCents()) + ", refunded "
                        + dollars(payment.refundedCents()));
        System.out.println(action + ": " + payment.id() + " is " + payment.status() + detail);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
