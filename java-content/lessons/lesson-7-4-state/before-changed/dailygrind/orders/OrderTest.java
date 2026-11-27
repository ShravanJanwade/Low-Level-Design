package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order")
class OrderTest {
    @Test
    @DisplayName("paying moves a new order into the queue")
    void payMovesToQueue() {
        assertEquals("#1 paid, in the queue", paidOrder().statusLine());
    }

    @Test
    @DisplayName("bumping a paid order starts brewing")
    void bumpPaidOrder() {
        Order order = paidOrder();
        order.bump();
        assertEquals("#1 brewing", order.statusLine());
    }

    @Test
    @DisplayName("bumping a brewing order makes it ready")
    void bumpBrewingOrder() {
        Order order = paidOrder();
        order.bump();
        order.bump();
        assertEquals("#1 ready for pickup", order.statusLine());
    }

    @Test
    @DisplayName("bumping a ready order marks it collected")
    void bumpReadyOrder() {
        Order order = paidOrder();
        order.bump();
        order.bump();
        order.bump();
        assertEquals("#1 collected", order.statusLine());
    }

    @Test
    @DisplayName("cancelling a paid order refunds the payment")
    void cancelPaidOrder() {
        Order order = paidOrder();
        order.cancel();
        assertEquals("#1 cancelled, 450 cents refunded", order.statusLine());
    }

    @Test
    @DisplayName("an unpaid order cannot be bumped")
    void bumpUnpaidOrder() {
        assertThrows(IllegalStateException.class, () -> new Order(1).bump());
    }

    @Test
    @DisplayName("a brewing order cannot be cancelled")
    void cancelBrewingOrder() {
        Order order = paidOrder();
        order.bump();
        assertThrows(IllegalStateException.class, order::cancel);
    }

    @Test
    @DisplayName("a ready order cannot be cancelled")
    void cancelReadyOrder() {
        Order order = paidOrder();
        order.bump();
        order.bump();
        assertThrows(IllegalStateException.class, order::cancel);
    }

    private static Order paidOrder() {
        Order order = new Order(1);
        order.pay(450);
        return order;
    }
}
