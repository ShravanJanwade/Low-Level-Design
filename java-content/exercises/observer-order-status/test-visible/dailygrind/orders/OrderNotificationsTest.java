package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order status notifications")
class OrderNotificationsTest {
    private final Order order = new Order(42, "Latte");
    private final List<String> heard = new ArrayList<>();

    @Test
    @DisplayName("the kitchen queues an order once it is paid")
    void kitchenQueuesPaidOrders() {
        KitchenScreen kitchen = new KitchenScreen();
        order.subscribe(kitchen);
        order.advanceTo(OrderStatus.PAID);
        assertEquals(List.of("#42 Latte"), kitchen.queue());
    }

    @Test
    @DisplayName("the kitchen drops an order once it is ready")
    void kitchenDropsReadyOrders() {
        KitchenScreen kitchen = new KitchenScreen();
        order.subscribe(kitchen);
        order.advanceTo(OrderStatus.PAID);
        order.advanceTo(OrderStatus.BREWING);
        order.advanceTo(OrderStatus.READY);
        assertEquals(List.of(), kitchen.queue());
    }

    @Test
    @DisplayName("the customer hears when the drink is being made and when it is ready")
    void customerHearsProgress() {
        CustomerApp app = new CustomerApp();
        order.subscribe(app);
        order.advanceTo(OrderStatus.PAID);
        order.advanceTo(OrderStatus.BREWING);
        order.advanceTo(OrderStatus.READY);
        assertEquals(List.of("Your Latte is being made", "Order 42 is ready at the counter"), app.messages());
    }

    @Test
    @DisplayName("every listener hears each change, in the order they subscribed")
    void everyListenerInOrder() {
        order.subscribe((o, from, to) -> heard.add("first " + from + " to " + to));
        order.subscribe((o, from, to) -> heard.add("second " + from + " to " + to));
        order.advanceTo(OrderStatus.PAID);
        assertEquals(List.of("first PLACED to PAID", "second PLACED to PAID"), heard);
    }

    @Test
    @DisplayName("an unsubscribed listener hears nothing more")
    void unsubscribedListenerHearsNothing() {
        OrderListener listener = (o, from, to) -> heard.add(String.valueOf(to));
        order.subscribe(listener);
        order.advanceTo(OrderStatus.PAID);
        order.unsubscribe(listener);
        order.advanceTo(OrderStatus.BREWING);
        assertEquals(List.of("PAID"), heard);
    }
}
