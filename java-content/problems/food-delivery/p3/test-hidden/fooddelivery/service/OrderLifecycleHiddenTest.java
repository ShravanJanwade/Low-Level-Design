package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.OrderStatus;
import fooddelivery.model.Restaurant;
import fooddelivery.strategy.SameZoneFirst;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FoodDeliveryService, part 2, hidden cases")
class OrderLifecycleHiddenTest {
    private static final Restaurant GREEN_BOWL = new Restaurant("green-bowl", "Green Bowl", "Salads", "CENTRAL", 48, 20,
            List.of(new MenuItem("caesar-salad", "Caesar salad", 950)));

    private final FoodDeliveryService app = withPartners(List.of(GREEN_BOWL));

    @Test
    @DisplayName("a refused move tells no listener")
    void refusalIsSilent() {
        Order order = place();
        List<OrderStatus> heard = new ArrayList<>();
        app.addListener(changed -> heard.add(changed.status()));

        assertThrows(IllegalStateException.class, () -> app.deliver(order.id()));

        assertEquals(List.of(), heard);
    }

    @Test
    @DisplayName("a listener that throws stops neither the other listeners nor the change")
    void brokenListener() {
        List<OrderStatus> heard = new ArrayList<>();
        app.addListener(changed -> {
            throw new IllegalStateException("the kitchen screen is off");
        });
        app.addListener(changed -> heard.add(changed.status()));
        Order order = place();

        app.accept(order.id());

        assertEquals(List.of(OrderStatus.PLACED, OrderStatus.ACCEPTED), heard);
        assertEquals(OrderStatus.ACCEPTED, app.findOrder(order.id()).orElseThrow().status());
    }

    @Test
    @DisplayName("a delivered or cancelled order never moves again")
    void finalStatuses() {
        Order delivered = place();
        app.accept(delivered.id());
        app.markReady(delivered.id());
        app.assignPartner(delivered.id());
        app.pickUp(delivered.id());
        app.deliver(delivered.id());
        Order cancelled = place();
        app.cancel(cancelled.id());

        assertThrows(IllegalStateException.class, () -> app.deliver(delivered.id()));
        assertThrows(IllegalStateException.class, () -> app.cancel(delivered.id()));
        assertThrows(IllegalStateException.class, () -> app.accept(cancelled.id()));
        assertThrows(IllegalStateException.class, () -> app.cancel(cancelled.id()));
    }

    @Test
    @DisplayName("a listener sees the order as it stands after the change")
    void listenerSeesTheNewState() {
        List<OrderStatus> seen = new ArrayList<>();
        app.addListener(changed -> seen.add(app.findOrder(changed.id()).orElseThrow().status()));
        Order order = place();

        app.accept(order.id());

        assertEquals(List.of(OrderStatus.PLACED, OrderStatus.ACCEPTED), seen);
    }

    @Test
    @DisplayName("each step must come in order: no pick-up before the food is ready")
    void noShortcuts() {
        Order order = place();
        app.accept(order.id());

        assertThrows(IllegalStateException.class, () -> app.pickUp(order.id()));
        assertThrows(IllegalStateException.class, () -> app.deliver(order.id()));
        assertThrows(IllegalStateException.class, () -> app.accept(order.id()));
    }

    @Test
    @DisplayName("a missing listener is refused")
    void nullListener() {
        assertThrows(NullPointerException.class, () -> app.addListener(null));
    }

    private Order place() {
        return app.placeOrder("Ben", "green-bowl", Map.of("caesar-salad", 1));
    }

    /** Part 3 gives the app delivery partners, so these earlier tests run with two of them. */
    private static FoodDeliveryService withPartners(List<Restaurant> restaurants) {
        return new FoodDeliveryService(restaurants, List.of(
                new DeliveryPartner("kiran", "Kiran", "CENTRAL"), new DeliveryPartner("meera", "Meera", "NORTH")),
                new SameZoneFirst());
    }
}
