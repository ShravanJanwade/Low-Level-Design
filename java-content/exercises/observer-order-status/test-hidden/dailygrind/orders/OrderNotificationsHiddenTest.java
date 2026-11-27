package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order status notifications, hidden cases")
class OrderNotificationsHiddenTest {
    private final Order order = new Order(7, "Mocha");
    private final List<String> heard = new ArrayList<>();

    @Test
    @DisplayName("a listener receives the order itself and sees its new status")
    void listenerSeesTheNewStatus() {
        order.subscribe((o, from, to) -> heard.add(o.number() + " " + o.drink() + " " + o.status()));
        order.advanceTo(OrderStatus.PAID);
        assertEquals(List.of("7 Mocha PAID"), heard);
    }

    @Test
    @DisplayName("an illegal move notifies nobody")
    void illegalMoveIsSilent() {
        order.subscribe((o, from, to) -> heard.add(String.valueOf(to)));
        assertThrows(IllegalStateException.class, () -> order.advanceTo(OrderStatus.READY));
        assertEquals(List.of(), heard);
    }

    @Test
    @DisplayName("a listener may unsubscribe while it is being notified")
    void unsubscribeDuringNotification() {
        OrderListener once = new OrderListener() {
            @Override
            public void statusChanged(Order o, OrderStatus from, OrderStatus to) {
                heard.add("once " + to);
                o.unsubscribe(this);
            }
        };
        order.subscribe(once);
        order.subscribe((o, from, to) -> heard.add("always " + to));
        order.advanceTo(OrderStatus.PAID);
        order.advanceTo(OrderStatus.BREWING);
        assertEquals(List.of("once PAID", "always PAID", "always BREWING"), heard);
    }

    @Test
    @DisplayName("subscribing the same listener twice still notifies it once per change")
    void duplicateSubscription() {
        OrderListener listener = (o, from, to) -> heard.add(String.valueOf(to));
        order.subscribe(listener);
        order.subscribe(listener);
        order.advanceTo(OrderStatus.PAID);
        assertEquals(List.of("PAID"), heard);
    }

    @Test
    @DisplayName("subscribe refuses a missing listener")
    void rejectsNull() {
        assertThrows(NullPointerException.class, () -> order.subscribe(null));
    }

    @Test
    @DisplayName("the customer app stays quiet when the order is only paid")
    void customerQuietWhenPaid() {
        CustomerApp app = new CustomerApp();
        order.subscribe(app);
        order.advanceTo(OrderStatus.PAID);
        assertEquals(List.of(), app.messages());
    }
}
