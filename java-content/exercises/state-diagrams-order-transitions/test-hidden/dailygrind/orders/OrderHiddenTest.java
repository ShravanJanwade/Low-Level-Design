package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.function.Executable;

@DisplayName("Order follows its state diagram, hidden cases")
class OrderHiddenTest {
    private final PickupScreen screen = new PickupScreen();

    private Order order(Pantry pantry) {
        return new Order("Ben", 450, pantry, screen);
    }

    @Test
    @DisplayName("paying exactly the price is enough")
    void exactPayment() {
        Order order = order(new Pantry(1));
        order.pay(450);
        assertEquals(Order.Status.PAID, order.status());
    }

    @Test
    @DisplayName("a rejected payment records nothing")
    void rejectedPaymentRecordsNothing() {
        Order order = order(new Pantry(1));
        assertThrows(IllegalArgumentException.class, () -> order.pay(449));
        assertEquals(0, order.paidCents());
    }

    @Test
    @DisplayName("brewing with no beans is rejected, uses nothing and calls nobody")
    void noBeans() {
        Pantry empty = new Pantry(0);
        Order order = order(empty);
        order.pay(450);
        assertThrows(IllegalStateException.class, order::brew);
        assertEquals(Order.Status.PAID, order.status());
        assertEquals(List.of(), screen.calls());
    }

    @Test
    @DisplayName("a paid order cannot be cancelled")
    void paidOrderCannotBeCancelled() {
        Order order = order(new Pantry(1));
        order.pay(450);
        IllegalStateException e = assertThrows(IllegalStateException.class, order::cancel);
        assertTrue(e.getMessage().contains("cancel") && e.getMessage().contains("PAID"));
        assertEquals(Order.Status.PAID, order.status());
    }

    @Test
    @DisplayName("a ready order cannot be paid again or brewed again")
    void readyOrderRejectsPayAndBrew() {
        Pantry pantry = new Pantry(2);
        Order order = order(pantry);
        order.pay(450);
        order.brew();
        assertThrows(IllegalStateException.class, () -> order.pay(450));
        assertThrows(IllegalStateException.class, order::brew);
        assertEquals(1, pantry.portions());
        assertEquals(450, order.paidCents());
    }

    @Test
    @DisplayName("collecting a drink that is not ready is rejected")
    void collectTooEarly() {
        Order order = order(new Pantry(1));
        order.pay(450);
        assertThrows(IllegalStateException.class, order::collect);
        assertEquals(Order.Status.PAID, order.status());
    }

    @Test
    @DisplayName("a collected order rejects every event")
    void collectedOrderIsFinished() {
        Order order = order(new Pantry(1));
        order.pay(450);
        order.brew();
        order.collect();
        assertRejectedEverything(order);
        assertEquals(Order.Status.COLLECTED, order.status());
    }

    @Test
    @DisplayName("a cancelled order rejects every event")
    void cancelledOrderIsFinished() {
        Order order = order(new Pantry(1));
        order.cancel();
        assertRejectedEverything(order);
        assertEquals(Order.Status.CANCELLED, order.status());
    }

    private static void assertRejectedEverything(Order order) {
        List<Executable> events =
                List.of(() -> order.pay(450), order::brew, order::collect, order::cancel);
        for (Executable event : events) {
            assertThrows(IllegalStateException.class, event);
        }
    }
}
