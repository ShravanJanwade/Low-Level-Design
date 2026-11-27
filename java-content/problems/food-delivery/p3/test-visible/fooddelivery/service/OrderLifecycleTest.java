package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import fooddelivery.exception.OrderNotFoundException;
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

@DisplayName("FoodDeliveryService, part 2: the order lifecycle")
class OrderLifecycleTest {
    private static final Restaurant SPICE_ROUTE = new Restaurant("spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30,
            List.of(new MenuItem("butter-chicken", "Butter chicken", 1_250), new MenuItem("garlic-naan", "Garlic naan", 350)));

    private final FoodDeliveryService app = withPartners(List.of(SPICE_ROUTE));

    @Test
    @DisplayName("an order moves from PLACED through ACCEPTED, READY and PICKED_UP to DELIVERED")
    void happyPath() {
        Order order = place();
        assertEquals(OrderStatus.PLACED, order.status());

        assertEquals(OrderStatus.ACCEPTED, app.accept(order.id()).status());
        assertEquals(OrderStatus.READY, app.markReady(order.id()).status());
        app.assignPartner(order.id());
        assertEquals(OrderStatus.PICKED_UP, app.pickUp(order.id()).status());
        assertEquals(OrderStatus.DELIVERED, app.deliver(order.id()).status());
        assertEquals(OrderStatus.DELIVERED, app.findOrder(order.id()).orElseThrow().status());
    }

    @Test
    @DisplayName("an order can be cancelled while it is placed or accepted")
    void cancelEarly() {
        Order placed = place();
        Order accepted = place();
        app.accept(accepted.id());

        assertEquals(OrderStatus.CANCELLED, app.cancel(placed.id()).status());
        assertEquals(OrderStatus.CANCELLED, app.cancel(accepted.id()).status());
    }

    @Test
    @DisplayName("an order that is ready can no longer be cancelled")
    void tooLateToCancel() {
        Order order = place();
        app.accept(order.id());
        app.markReady(order.id());

        assertThrows(IllegalStateException.class, () -> app.cancel(order.id()));
    }

    @Test
    @DisplayName("a move the lifecycle does not allow is refused and changes nothing")
    void skippedStep() {
        Order order = place();

        assertThrows(IllegalStateException.class, () -> app.markReady(order.id()));
        assertEquals(OrderStatus.PLACED, app.findOrder(order.id()).orElseThrow().status());
    }

    @Test
    @DisplayName("a listener hears about the new order and then each change, in order")
    void listenerHearsEveryStep() {
        List<String> heard = new ArrayList<>();
        app.addListener(order -> heard.add(order.id() + " " + order.status()));

        Order order = place();
        app.accept(order.id());
        app.markReady(order.id());

        assertEquals(List.of("O1 PLACED", "O1 ACCEPTED", "O1 READY"), heard);
    }

    @Test
    @DisplayName("listeners are told in the order they were added")
    void listenersInOrder() {
        List<String> heard = new ArrayList<>();
        app.addListener(order -> heard.add("phone " + order.status()));
        app.addListener(order -> heard.add("kitchen " + order.status()));

        app.accept(place().id());

        assertEquals(List.of("phone PLACED", "kitchen PLACED", "phone ACCEPTED", "kitchen ACCEPTED"), heard);
    }

    @Test
    @DisplayName("an unknown order id throws OrderNotFoundException")
    void unknownOrder() {
        assertThrows(OrderNotFoundException.class, () -> app.accept("O9"));
        assertThrows(OrderNotFoundException.class, () -> app.cancel("O9"));
    }

    private Order place() {
        return app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 2));
    }

    /** Part 3 gives the app delivery partners, so these earlier tests run with two of them. */
    private static FoodDeliveryService withPartners(List<Restaurant> restaurants) {
        return new FoodDeliveryService(restaurants, List.of(
                new DeliveryPartner("kiran", "Kiran", "CENTRAL"), new DeliveryPartner("meera", "Meera", "NORTH")),
                new SameZoneFirst());
    }
}
