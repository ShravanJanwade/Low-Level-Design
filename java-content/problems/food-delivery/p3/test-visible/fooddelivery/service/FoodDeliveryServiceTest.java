package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import fooddelivery.exception.RestaurantNotFoundException;
import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.OrderLine;
import fooddelivery.model.Restaurant;
import fooddelivery.search.CuisineIs;
import fooddelivery.search.DeliversWithin;
import fooddelivery.search.RatingAtLeast;
import fooddelivery.strategy.SameZoneFirst;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FoodDeliveryService, part 1 rules")
class FoodDeliveryServiceTest {
    private static final MenuItem BUTTER_CHICKEN = new MenuItem("butter-chicken", "Butter chicken", 1_250);
    private static final MenuItem GARLIC_NAAN = new MenuItem("garlic-naan", "Garlic naan", 350);
    private static final MenuItem MANGO_LASSI = new MenuItem("mango-lassi", "Mango lassi", 400);
    private static final Restaurant SPICE_ROUTE = new Restaurant(
            "spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30, List.of(BUTTER_CHICKEN, GARLIC_NAAN, MANGO_LASSI));
    private static final Restaurant THAI_ORCHID = new Restaurant("thai-orchid", "Thai Orchid", "Thai", "NORTH", 42, 25,
            List.of(new MenuItem("green-curry", "Green curry", 1_100)));
    private static final Restaurant CURRY_HOUSE = new Restaurant("curry-house", "Curry House", "Indian", "SOUTH", 41, 40,
            List.of(new MenuItem("dal-makhani", "Dal makhani", 900)));
    private static final Restaurant GREEN_BOWL = new Restaurant("green-bowl", "Green Bowl", "Salads", "CENTRAL", 48, 20,
            List.of(new MenuItem("caesar-salad", "Caesar salad", 950)));

    private final FoodDeliveryService app =
            withPartners(List.of(SPICE_ROUTE, THAI_ORCHID, CURRY_HOUSE, GREEN_BOWL));

    @Test
    @DisplayName("search returns every match, best rated first")
    void bestRatedFirst() {
        assertEquals(List.of(SPICE_ROUTE, CURRY_HOUSE), app.search(new CuisineIs("Indian")));
    }

    @Test
    @DisplayName("rules combine with and: Indian, 4.0 stars or more, delivered within 35 minutes")
    void andCombines() {
        assertEquals(List.of(SPICE_ROUTE),
                app.search(new CuisineIs("Indian").and(new RatingAtLeast(40)).and(new DeliversWithin(35))));
    }

    @Test
    @DisplayName("or matches either rule, and not matches everything else")
    void orAndNot() {
        assertEquals(List.of(GREEN_BOWL, SPICE_ROUTE, THAI_ORCHID), app.search(new RatingAtLeast(45).or(new CuisineIs("Thai"))));
        assertEquals(List.of(GREEN_BOWL, THAI_ORCHID), app.search(new CuisineIs("Indian").not()));
    }

    @Test
    @DisplayName("a menu lists its dishes in the order they are printed")
    void menu() {
        assertEquals(List.of(BUTTER_CHICKEN, GARLIC_NAAN, MANGO_LASSI), app.menu("spice-route"));
    }

    @Test
    @DisplayName("an order lists its dishes in menu order, each at its menu price")
    void orderLines() {
        Order order = app.placeOrder("Asha", "spice-route", Map.of("mango-lassi", 1, "garlic-naan", 3, "butter-chicken", 2));

        assertEquals(List.of(
                new OrderLine("butter-chicken", "Butter chicken", 2, 1_250),
                new OrderLine("garlic-naan", "Garlic naan", 3, 350),
                new OrderLine("mango-lassi", "Mango lassi", 1, 400)), order.lines());
        assertEquals(3_950, order.totalCents());
    }

    @Test
    @DisplayName("orders get the ids O1, O2 and so on")
    void ids() {
        assertEquals("O1", app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 1)).id());
        assertEquals("O2", app.placeOrder("Ben", "green-bowl", Map.of("caesar-salad", 1)).id());
    }

    @Test
    @DisplayName("an order for a dish the restaurant does not serve is refused")
    void unknownDish() {
        assertThrows(IllegalArgumentException.class, () -> app.placeOrder("Asha", "spice-route", Map.of("pad-thai", 1)));
    }

    @Test
    @DisplayName("an unknown restaurant throws RestaurantNotFoundException")
    void unknownRestaurant() {
        assertThrows(RestaurantNotFoundException.class, () -> app.menu("noodle-bar"));
        assertThrows(RestaurantNotFoundException.class, () -> app.placeOrder("Asha", "noodle-bar", Map.of("ramen", 1)));
    }

    /** Part 3 gives the app delivery partners, so these earlier tests run with two of them. */
    private static FoodDeliveryService withPartners(List<Restaurant> restaurants) {
        return new FoodDeliveryService(restaurants, List.of(
                new DeliveryPartner("kiran", "Kiran", "CENTRAL"), new DeliveryPartner("meera", "Meera", "NORTH")),
                new SameZoneFirst());
    }
}
