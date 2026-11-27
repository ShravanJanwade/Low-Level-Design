package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import fooddelivery.exception.NoPartnerAvailableException;
import fooddelivery.model.DeliveryPartner;
import fooddelivery.model.MenuItem;
import fooddelivery.model.Order;
import fooddelivery.model.Restaurant;
import fooddelivery.strategy.AssignmentStrategy;
import fooddelivery.strategy.SameZoneFirst;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import java.util.function.Supplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("FoodDeliveryService, part 3: delivery partners")
class PartnersTest {
    private static final Restaurant SPICE_ROUTE = new Restaurant("spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30,
            List.of(new MenuItem("garlic-naan", "Garlic naan", 350)));
    private static final Restaurant THAI_ORCHID = new Restaurant("thai-orchid", "Thai Orchid", "Thai", "NORTH", 42, 25,
            List.of(new MenuItem("pad-thai", "Pad thai", 1_000)));
    private static final DeliveryPartner KIRAN = new DeliveryPartner("kiran", "Kiran", "CENTRAL");
    private static final DeliveryPartner MEERA = new DeliveryPartner("meera", "Meera", "NORTH");
    private static final DeliveryPartner RAVI = new DeliveryPartner("ravi", "Ravi", "CENTRAL");

    /** Every dispatcher thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("two orders assigned at the same moment get two different partners")
    void twoOrdersTwoPartners() throws InterruptedException {
        GatedAssignment assignment = new GatedAssignment();
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN, RAVI), assignment);
        String first = acceptedOrder(app, "spice-route", "garlic-naan");
        String second = acceptedOrder(app, "spice-route", "garlic-naan");

        Outcomes outcomes = race(assignment, List.of(() -> app.assignPartner(first), () -> app.assignPartner(second)));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(List.of(), outcomes.refusals());
        List<String> partners = outcomes.orders().stream().map(order -> order.partner().orElseThrow()).sorted().toList();
        assertEquals(List.of("kiran", "ravi"), partners, "one partner was given two orders");
        assertEquals(List.of(), app.freePartners());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two orders race for the last free partner: one gets the partner and the other is refused")
    void lastFreePartner() throws InterruptedException {
        GatedAssignment assignment = new GatedAssignment();
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), assignment);
        String first = acceptedOrder(app, "spice-route", "garlic-naan");
        String second = acceptedOrder(app, "spice-route", "garlic-naan");

        Outcomes outcomes = race(assignment, List.of(() -> app.assignPartner(first), () -> app.assignPartner(second)));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.orders().size(), "exactly one order may get the last partner");
        assertEquals(List.of("NoPartnerAvailableException"), outcomes.refusals());
    }

    @Test
    @DisplayName("SameZoneFirst prefers a free partner in the restaurant's zone, then the lowest id")
    void sameZoneFirst() {
        FoodDeliveryService app =
                new FoodDeliveryService(List.of(SPICE_ROUTE, THAI_ORCHID), List.of(RAVI, MEERA, KIRAN), new SameZoneFirst());

        assertEquals(Optional.of("kiran"), app.assignPartner(acceptedOrder(app, "spice-route", "garlic-naan")).partner());
        assertEquals(Optional.of("meera"), app.assignPartner(acceptedOrder(app, "thai-orchid", "pad-thai")).partner());
        assertEquals(Optional.of("ravi"), app.assignPartner(acceptedOrder(app, "spice-route", "garlic-naan")).partner());
    }

    @Test
    @DisplayName("an order cannot be picked up until a partner is assigned")
    void noPickUpWithoutPartner() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), new SameZoneFirst());
        String order = acceptedOrder(app, "spice-route", "garlic-naan");
        app.markReady(order);

        assertThrows(IllegalStateException.class, () -> app.pickUp(order));
        app.assignPartner(order);
        assertEquals(Optional.of("kiran"), app.pickUp(order).partner());
    }

    @Test
    @DisplayName("delivering an order frees its partner for the next order")
    void deliveryFreesThePartner() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), new SameZoneFirst());
        String first = acceptedOrder(app, "spice-route", "garlic-naan");
        app.assignPartner(first);
        app.markReady(first);
        app.pickUp(first);
        String second = acceptedOrder(app, "spice-route", "garlic-naan");
        assertThrows(NoPartnerAvailableException.class, () -> app.assignPartner(second));

        app.deliver(first);

        assertEquals(List.of(KIRAN), app.freePartners());
        assertEquals(Optional.of("kiran"), app.assignPartner(second).partner());
    }

    @Test
    @DisplayName("listeners hear about an assignment, with the partner on the order")
    void listenersHearTheAssignment() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), new SameZoneFirst());
        List<String> heard = new ArrayList<>();
        app.addListener(order -> heard.add(order.status() + " " + order.partner().orElse("-")));

        app.assignPartner(acceptedOrder(app, "spice-route", "garlic-naan"));

        assertEquals(List.of("PLACED -", "ACCEPTED -", "ACCEPTED kiran"), heard);
    }

    private static String acceptedOrder(FoodDeliveryService app, String restaurantId, String itemId) {
        Order order = app.placeOrder("Asha", restaurantId, Map.of(itemId, 1));
        return app.accept(order.id()).id();
    }

    /** Starts one dispatcher thread per attempt, holds each one inside choose, then lets them all finish. */
    private static Outcomes race(GatedAssignment assignment, List<Supplier<Order>> attempts) throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Outcomes outcomes = new Outcomes();
        List<Thread> dispatchers = new ArrayList<>();
        try {
            for (Supplier<Order> attempt : attempts) {
                dispatchers.add(startDispatcher(() -> outcomes.record(attempt)));
            }
            waitUntil(() -> assignment.settled(dispatchers),
                    "every dispatcher should be choosing a partner or waiting for the dispatcher that is");
        } finally {
            assignment.open();
        }
        awaitFinished(dispatchers);
        return outcomes;
    }

    /**
     * Chooses like SameZoneFirst, then holds the dispatcher inside choose until the test opens the
     * gate. A service with no guard lets every dispatcher choose the same partner before any records it.
     */
    private static final class GatedAssignment implements AssignmentStrategy {
        private final AssignmentStrategy chooser = new SameZoneFirst();
        private final Thread testThread = Thread.currentThread();
        private final Set<Thread> chose = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Optional<DeliveryPartner> choose(Order order, Restaurant restaurant, List<DeliveryPartner> freePartners) {
            Optional<DeliveryPartner> choice = chooser.choose(order, restaurant, freePartners);
            if (Thread.currentThread() != testThread) {
                chose.add(Thread.currentThread());
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return choice;
        }

        /** True once every dispatcher has chosen, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> dispatchers) {
            return dispatchers.stream().allMatch(t -> chose.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /** What the dispatchers got back: assigned orders, the refusals the rules allow, and anything else. */
    private static final class Outcomes {
        private final Queue<Order> orders = new ConcurrentLinkedQueue<>();
        private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        void record(Supplier<Order> attempt) {
            try {
                orders.add(attempt.get());
            } catch (NoPartnerAvailableException | IllegalStateException refused) {
                refusals.add(refused.getClass().getSimpleName());
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        }

        List<Order> orders() {
            return List.copyOf(orders);
        }

        List<String> refusals() {
            return List.copyOf(refusals);
        }

        List<String> problems() {
            return List.copyOf(problems);
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED || state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    private static Thread startDispatcher(Runnable work) {
        Thread dispatcher = new Thread(work);
        dispatcher.setDaemon(true);
        STARTED.add(dispatcher);
        dispatcher.start();
        return dispatcher;
    }

    /** Fails at once, starting no threads, if dispatchers from an earlier run are still stuck inside the service. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Dispatcher threads from an earlier run are still stuck inside the service: fix that first");
        }
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private static void awaitFinished(List<Thread> dispatchers) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread dispatcher : dispatchers) {
            dispatcher.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (dispatcher.isAlive()) {
                fail("A dispatcher is still inside the service two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
