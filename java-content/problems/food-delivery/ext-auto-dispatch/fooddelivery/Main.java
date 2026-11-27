package fooddelivery;

import fooddelivery.exception.NoPartnerAvailableException;
import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.search.CuisineIs;
import fooddelivery.search.DeliversWithin;
import fooddelivery.search.RatingAtLeast;
import fooddelivery.service.AutoDispatch;
import fooddelivery.service.FoodDeliveryService;
import fooddelivery.strategy.SameZoneFirst;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/** Runs every part with AutoDispatch assigning partners: an order to delivery, a cancel, a wait, then dispatchers at once. */
public final class Main {
    private static final int DISPATCHERS = 3;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        FoodDeliveryService app = new FoodDeliveryService(restaurants(), partners(), new SameZoneFirst());
        print("Indian, 4.0 stars or more, within 35 minutes",
                app.search(new CuisineIs("Indian").and(new RatingAtLeast(40)).and(new DeliversWithin(35))));
        app.addListener(order -> System.out.println("  tracker: " + order.id() + " is " + order.status()
                + order.partner().map(partner -> ", carried by " + partner).orElse("")));
        app.addListener(new AutoDispatch(app)); // added after the tracker, so the tracker hears each step in order

        Order asha = app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 3, "butter-chicken", 2));
        System.out.println(asha.id() + ": Asha orders " + describe(asha) + "; total " + dollars(asha.totalCents()));
        app.accept(asha.id());
        app.markReady(asha.id());
        app.pickUp(asha.id());
        app.deliver(asha.id());

        Order ben = app.placeOrder("Ben", "thai-orchid", Map.of("pad-thai", 1));
        app.accept(ben.id());
        app.cancel(ben.id());
        System.out.println("Free again: " + app.freePartners().stream().map(DeliveryPartner::id).collect(Collectors.joining(", ")));

        waitForAPartner();
        dispatchAtOnce();
    }

    /** One partner and two orders: the second waits until the first is delivered, then goes to the same partner. */
    private static void waitForAPartner() {
        FoodDeliveryService app = new FoodDeliveryService(
                restaurants(), List.of(new DeliveryPartner("kiran", "Kiran", "CENTRAL")), new SameZoneFirst());
        app.addListener(new AutoDispatch(app));
        Order chen = app.placeOrder("Chen", "green-bowl", Map.of("caesar-salad", 1));
        Order dara = app.placeOrder("Dara", "green-bowl", Map.of("caesar-salad", 1));
        app.accept(chen.id());
        app.accept(dara.id());
        System.out.println("One partner: " + chen.id() + " goes to " + partnerOf(app, chen) + ", " + dara.id() + " waits");
        app.markReady(chen.id());
        app.pickUp(chen.id());
        app.deliver(chen.id());
        System.out.println(chen.id() + " delivered: " + dara.id() + " now goes to " + partnerOf(app, dara));
    }

    private static String partnerOf(FoodDeliveryService app, Order order) {
        return app.findOrder(order.id()).orElseThrow().partner().orElse("nobody");
    }

    /** Three dispatchers assign three new orders at the same moment, with two partners free in the zone. */
    private static void dispatchAtOnce() throws InterruptedException, ExecutionException {
        FoodDeliveryService busy = new FoodDeliveryService(restaurants(), List.of(
                new DeliveryPartner("kiran", "Kiran", "CENTRAL"), new DeliveryPartner("ravi", "Ravi", "CENTRAL")),
                new SameZoneFirst());
        List<Callable<Optional<String>>> dispatchers = new ArrayList<>();
        for (int i = 1; i <= DISPATCHERS; i++) {
            Order order = busy.placeOrder("Guest " + i, "spice-route", Map.of("mango-lassi", 1));
            busy.accept(order.id());
            dispatchers.add(() -> assign(busy, order.id()));
        }
        ExecutorService pool = Executors.newFixedThreadPool(DISPATCHERS);
        Set<String> partners = new HashSet<>();
        int refused = 0;
        try {
            for (Future<Optional<String>> result : pool.invokeAll(dispatchers)) {
                Optional<String> partner = result.get();
                partner.ifPresent(partners::add);
                refused += partner.isPresent() ? 0 : 1;
            }
        } finally {
            pool.shutdown();
            pool.awaitTermination(5, TimeUnit.SECONDS);
        }
        System.out.println(DISPATCHERS + " orders assigned at once with 2 partners free: " + partners.size()
                + " carried by different partners, " + refused + " refused");
    }

    private static Optional<String> assign(FoodDeliveryService app, String orderId) {
        try {
            return app.assignPartner(orderId).partner();
        } catch (NoPartnerAvailableException none) {
            return Optional.empty();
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

    /** The riders on shift: two in the centre, one in the north. */
    static List<DeliveryPartner> partners() {
        return List.of(
                new DeliveryPartner("ravi", "Ravi", "CENTRAL"),
                new DeliveryPartner("meera", "Meera", "NORTH"),
                new DeliveryPartner("kiran", "Kiran", "CENTRAL"));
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
