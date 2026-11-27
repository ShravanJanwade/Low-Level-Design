package fooddelivery;

import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.search.CuisineIs;
import fooddelivery.search.DeliversWithin;
import fooddelivery.search.RatingAtLeast;
import fooddelivery.service.FoodDeliveryService;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Runs part 1: three searches built from small rules, a menu, an order, and a refused order. */
public final class Main {

    public static void main(String[] args) {
        FoodDeliveryService app = new FoodDeliveryService(restaurants());
        print("Indian, 4.0 stars or more, within 35 minutes",
                app.search(new CuisineIs("Indian").and(new RatingAtLeast(40)).and(new DeliversWithin(35))));
        print("4.5 stars or more, or Thai", app.search(new RatingAtLeast(45).or(new CuisineIs("Thai"))));
        print("Anything but Indian", app.search(new CuisineIs("Indian").not()));
        System.out.println("Spice Route menu: " + app.menu("spice-route").stream()
                .map(item -> item.name() + " " + dollars(item.priceCents()))
                .collect(Collectors.joining(", ")));

        Order order = app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 3, "butter-chicken", 2));
        System.out.println(order.id() + ": " + order.customer() + " orders " + describe(order)
                + "; total " + dollars(order.totalCents()));
        try {
            app.placeOrder("Ben", "spice-route", Map.of("pad-thai", 1));
        } catch (IllegalArgumentException refused) {
            System.out.println("Refused Ben: " + refused.getMessage());
        }
    }

    /** The demo city: four restaurants in three zones. */
    static List<Restaurant> restaurants() {
        return List.of(
                new Restaurant("spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30, List.of(
                        new MenuItem("butter-chicken", "Butter chicken", 1_250),
                        new MenuItem("garlic-naan", "Garlic naan", 350),
                        new MenuItem("mango-lassi", "Mango lassi", 400))),
                new Restaurant("thai-orchid", "Thai Orchid", "Thai", "NORTH", 42, 25, List.of(
                        new MenuItem("green-curry", "Green curry", 1_100),
                        new MenuItem("pad-thai", "Pad thai", 1_000))),
                new Restaurant("curry-house", "Curry House", "Indian", "SOUTH", 41, 40, List.of(
                        new MenuItem("dal-makhani", "Dal makhani", 900),
                        new MenuItem("jeera-rice", "Jeera rice", 450))),
                new Restaurant("green-bowl", "Green Bowl", "Salads", "CENTRAL", 48, 20, List.of(
                        new MenuItem("caesar-salad", "Caesar salad", 950))));
    }

    private static void print(String search, List<Restaurant> found) {
        System.out.println(search + ": " + found.stream()
                .map(r -> r.name() + " (" + r.ratingTenths() / 10 + "." + r.ratingTenths() % 10 + ", " + r.deliveryMinutes() + " min)")
                .collect(Collectors.joining(", ")));
    }

    static String describe(Order order) {
        return order.lines().stream()
                .map(line -> line.quantity() + " x " + line.name())
                .collect(Collectors.joining(", "));
    }

    static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
