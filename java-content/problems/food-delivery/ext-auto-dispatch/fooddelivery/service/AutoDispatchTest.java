package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.strategy.SameZoneFirst;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("AutoDispatch")
class AutoDispatchTest {
    private static final Restaurant GREEN_BOWL = new Restaurant("green-bowl", "Green Bowl", "Salads", "CENTRAL", 48, 20,
            List.of(new MenuItem("caesar-salad", "Caesar salad", 950)));

    private final FoodDeliveryService app = new FoodDeliveryService(
            List.of(GREEN_BOWL), List.of(new DeliveryPartner("kiran", "Kiran", "CENTRAL")), new SameZoneFirst());

    @Test
    @DisplayName("an accepted order gets a partner without anyone asking")
    void assignsOnAccept() {
        app.addListener(new AutoDispatch(app));
        Order order = app.placeOrder("Chen", "green-bowl", Map.of("caesar-salad", 1));

        app.accept(order.id());

        assertEquals(Optional.of("kiran"), app.findOrder(order.id()).orElseThrow().partner());
    }

    @Test
    @DisplayName("an order that finds nobody free waits, and gets the first partner who is freed")
    void waitsForAFreedPartner() {
        app.addListener(new AutoDispatch(app));
        Order first = app.placeOrder("Chen", "green-bowl", Map.of("caesar-salad", 1));
        Order second = app.placeOrder("Dara", "green-bowl", Map.of("caesar-salad", 1));
        app.accept(first.id());
        app.accept(second.id());
        assertTrue(app.findOrder(second.id()).orElseThrow().partner().isEmpty());

        app.markReady(first.id());
        app.pickUp(first.id());
        app.deliver(first.id());

        assertEquals(Optional.of("kiran"), app.findOrder(second.id()).orElseThrow().partner());
    }
}
