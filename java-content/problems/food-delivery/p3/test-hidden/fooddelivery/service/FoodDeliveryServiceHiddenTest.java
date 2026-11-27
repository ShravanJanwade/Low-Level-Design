package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.search.CuisineIs;
import fooddelivery.search.DeliversWithin;
import fooddelivery.search.RatingAtLeast;
import fooddelivery.strategy.SameZoneFirst;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FoodDeliveryService, part 1, hidden cases")
class FoodDeliveryServiceHiddenTest {
    private static final Restaurant SPICE_ROUTE = new Restaurant("spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30,
            List.of(new MenuItem("butter-chicken", "Butter chicken", 1_250), new MenuItem("garlic-naan", "Garlic naan", 350)));
    private static final Restaurant TANDOOR = new Restaurant("tandoor", "Tandoor", "indian", "NORTH", 46, 35,
            List.of(new MenuItem("kebab", "Kebab", 800)));
    private static final Restaurant AMBER = new Restaurant("amber", "Amber", "Indian", "SOUTH", 46, 45,
            List.of(new MenuItem("biryani", "Biryani", 1_400)));

    private final FoodDeliveryService app = withPartners(List.of(SPICE_ROUTE, TANDOOR, AMBER));

    @Test
    @DisplayName("a refused order changes nothing and uses up no id")
    void refusalUsesNoId() {
        assertThrows(IllegalArgumentException.class, () -> app.placeOrder("Asha", "spice-route", Map.of("pizza", 1)));

        assertEquals("O1", app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 1)).id());
    }

    @Test
    @DisplayName("an order needs a customer and at least one dish, each ordered at least once")
    void badOrders() {
        assertThrows(IllegalArgumentException.class, () -> app.placeOrder(" ", "spice-route", Map.of("garlic-naan", 1)));
        assertThrows(NullPointerException.class, () -> app.placeOrder(null, "spice-route", Map.of("garlic-naan", 1)));
        assertThrows(IllegalArgumentException.class, () -> app.placeOrder("Asha", "spice-route", Map.of()));
        assertThrows(IllegalArgumentException.class, () -> app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 0)));
        assertTrue(app.findOrder("O1").isEmpty());
    }

    @Test
    @DisplayName("the rules refuse a blank cuisine, a rating outside 0 to 5 stars, and less than a minute")
    void badRules() {
        assertThrows(IllegalArgumentException.class, () -> new CuisineIs(" "));
        assertThrows(IllegalArgumentException.class, () -> new RatingAtLeast(51));
        assertThrows(IllegalArgumentException.class, () -> new RatingAtLeast(-1));
        assertThrows(IllegalArgumentException.class, () -> new DeliversWithin(0));
    }

    @Test
    @DisplayName("cuisines match whatever their case")
    void cuisineIgnoresCase() {
        assertEquals(3, app.search(new CuisineIs("INDIAN")).size());
    }

    @Test
    @DisplayName("restaurants with the same rating are listed by name")
    void tiesByName() {
        assertEquals(List.of(AMBER, SPICE_ROUTE, TANDOOR), app.search(new RatingAtLeast(40)));
    }

    @Test
    @DisplayName("limits are inclusive: 4.6 stars is at least 4.6, and 30 minutes is within 30")
    void inclusiveLimits() {
        assertEquals(List.of(AMBER, SPICE_ROUTE, TANDOOR), app.search(new RatingAtLeast(46)));
        assertEquals(List.of(SPICE_ROUTE), app.search(new DeliversWithin(30)));
    }

    @Test
    @DisplayName("a rule that matches nothing gives an empty list")
    void noMatches() {
        assertEquals(List.of(), app.search(new CuisineIs("Thai").and(new DeliversWithin(20))));
    }

    @Test
    @DisplayName("a restaurant listed twice is rejected")
    void duplicateRestaurant() {
        assertThrows(IllegalArgumentException.class, () -> withPartners(List.of(SPICE_ROUTE, SPICE_ROUTE)));
    }

    @Test
    @DisplayName("findOrder finds an order by its id, and nothing for an unknown id")
    void findOrder() {
        Order order = app.placeOrder("Asha", "tandoor", Map.of("kebab", 2));

        assertEquals(Optional.of(order), app.findOrder("O1"));
        assertTrue(app.findOrder("O9").isEmpty());
    }

    /** Part 3 gives the app delivery partners, so these earlier tests run with two of them. */
    private static FoodDeliveryService withPartners(List<Restaurant> restaurants) {
        return new FoodDeliveryService(restaurants, List.of(
                new DeliveryPartner("kiran", "Kiran", "CENTRAL"), new DeliveryPartner("meera", "Meera", "NORTH")),
                new SameZoneFirst());
    }
}
