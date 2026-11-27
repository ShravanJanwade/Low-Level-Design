package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order follows its state diagram")
class OrderTest {
    private final Pantry pantry = new Pantry(3);
    private final PickupScreen screen = new PickupScreen();
    private final Order order = new Order("Ana", 450, pantry, screen);

    @Test
    @DisplayName("pay moves a placed order to PAID and records the payment")
    void payMovesToPaid() {
        order.pay(500);
        assertEquals(Order.Status.PAID, order.status());
        assertEquals(500, order.paidCents());
    }

    @Test
    @DisplayName("paying less than the price is rejected and the order stays PLACED")
    void shortPaymentIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> order.pay(400));
        assertEquals(Order.Status.PLACED, order.status());
    }

    @Test
    @DisplayName("brew moves a paid order to READY, uses beans and calls the customer")
    void brewMovesToReady() {
        order.pay(450);
        order.brew();
        assertEquals(Order.Status.READY, order.status());
        assertEquals(2, pantry.portions());
        assertEquals(List.of("Ana"), screen.calls());
    }

    @Test
    @DisplayName("collect moves a ready order to COLLECTED")
    void collectMovesToCollected() {
        order.pay(450);
        order.brew();
        order.collect();
        assertEquals(Order.Status.COLLECTED, order.status());
    }

    @Test
    @DisplayName("cancel moves a placed order to CANCELLED")
    void cancelMovesToCancelled() {
        order.cancel();
        assertEquals(Order.Status.CANCELLED, order.status());
    }

    @Test
    @DisplayName("brewing an unpaid order is rejected with a message naming the event and state")
    void brewBeforePayIsRejected() {
        IllegalStateException e = assertThrows(IllegalStateException.class, order::brew);
        assertTrue(
                e.getMessage().contains("brew") && e.getMessage().contains("PLACED"),
                "Name the event and the current state, such as: Cannot brew an order that is PLACED");
        assertEquals(Order.Status.PLACED, order.status());
    }
}
