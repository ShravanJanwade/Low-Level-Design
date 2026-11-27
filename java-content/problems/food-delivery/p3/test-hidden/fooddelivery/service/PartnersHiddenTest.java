package fooddelivery.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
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
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import java.util.function.Supplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("FoodDeliveryService, part 3, hidden cases")
class PartnersHiddenTest {
    private static final Restaurant SPICE_ROUTE = new Restaurant("spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30,
            List.of(new MenuItem("garlic-naan", "Garlic naan", 350)));
    private static final Restaurant THAI_ORCHID = new Restaurant("thai-orchid", "Thai Orchid", "Thai", "NORTH", 42, 25,
            List.of(new MenuItem("pad-thai", "Pad thai", 1_000)));
    private static final DeliveryPartner KIRAN = new DeliveryPartner("kiran", "Kiran", "CENTRAL");
    private static final DeliveryPartner RAVI = new DeliveryPartner("ravi", "Ravi", "CENTRAL");

    /** Every dispatcher thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("one order assigned from two threads at once gets exactly one partner")
    void oneOrderTwoDispatchers() throws InterruptedException {
        GatedAssignment assignment = new GatedAssignment();
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN, RAVI), assignment);
        String order = acceptedOrder(app, "spice-route", "garlic-naan");

        Outcomes outcomes = race(assignment, List.of(() -> app.assignPartner(order), () -> app.assignPartner(order)));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.orders().size(), "an order may get only one partner");
        assertEquals(List.of("IllegalStateException"), outcomes.refusals());
        assertEquals(List.of(RAVI), app.freePartners(), "the second dispatcher must not tie up a partner");
    }

    @Test
    @DisplayName("listeners are called after the service releases its lock")
    void listenersOutsideTheLock() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), new SameZoneFirst());
        List<Boolean> otherThreadGotIn = new CopyOnWriteArrayList<>();
        app.addListener(order -> otherThreadGotIn.add(anotherThreadCanRead(app, order.id())));

        app.assignPartner(acceptedOrder(app, "spice-route", "garlic-naan"));

        assertEquals(List.of(true, true, true), otherThreadGotIn,
                "a listener ran while the service still held its lock, so another thread could not read an order");
    }

    @Test
    @DisplayName("only an accepted or ready order without a partner can get one")
    void whoCanGetAPartner() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN, RAVI), new SameZoneFirst());
        Order placed = app.placeOrder("Asha", "spice-route", Map.of("garlic-naan", 1));
        String assigned = acceptedOrder(app, "spice-route", "garlic-naan");
        app.assignPartner(assigned);

        assertThrows(IllegalStateException.class, () -> app.assignPartner(placed.id()));
        assertThrows(IllegalStateException.class, () -> app.assignPartner(assigned));
        assertEquals(List.of(RAVI), app.freePartners());
    }

    @Test
    @DisplayName("cancelling an order frees its partner")
    void cancelFreesThePartner() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), new SameZoneFirst());
        String order = acceptedOrder(app, "spice-route", "garlic-naan");
        app.assignPartner(order);

        app.cancel(order);

        assertEquals(List.of(KIRAN), app.freePartners());
    }

    @Test
    @DisplayName("the service refuses a partner that the strategy invents")
    void inventedPartner() {
        AssignmentStrategy ghostly = (order, restaurant, free) -> Optional.of(new DeliveryPartner("ghost", "Ghost", "CENTRAL"));
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN), ghostly);
        String order = acceptedOrder(app, "spice-route", "garlic-naan");

        assertThrows(IllegalStateException.class, () -> app.assignPartner(order));
        assertTrue(app.findOrder(order).orElseThrow().partner().isEmpty());
        assertEquals(List.of(KIRAN), app.freePartners());
    }

    @Test
    @DisplayName("a partner listed twice is rejected")
    void duplicatePartner() {
        assertThrows(IllegalArgumentException.class,
                () -> new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(KIRAN, KIRAN), new SameZoneFirst()));
    }

    @Test
    @DisplayName("with no free partner in the zone, the lowest id from another zone is chosen")
    void otherZone() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(THAI_ORCHID), List.of(RAVI, KIRAN), new SameZoneFirst());

        assertEquals(Optional.of("kiran"), app.assignPartner(acceptedOrder(app, "thai-orchid", "pad-thai")).partner());
    }

    @Test
    @DisplayName("with nobody free, assignPartner throws NoPartnerAvailableException and changes nothing")
    void nobodyFree() {
        FoodDeliveryService app = new FoodDeliveryService(List.of(SPICE_ROUTE), List.of(), new SameZoneFirst());
        String order = acceptedOrder(app, "spice-route", "garlic-naan");

        assertThrows(NoPartnerAvailableException.class, () -> app.assignPartner(order));
        assertTrue(app.findOrder(order).orElseThrow().partner().isEmpty());
    }

    private static String acceptedOrder(FoodDeliveryService app, String restaurantId, String itemId) {
        Order order = app.placeOrder("Asha", restaurantId, Map.of(itemId, 1));
        return app.accept(order.id()).id();
    }

    /** True when a second thread can read the order within a second, which it cannot while the lock is held. */
    private static boolean anotherThreadCanRead(FoodDeliveryService app, String orderId) {
        Thread reader = new Thread(() -> app.findOrder(orderId));
        reader.setDaemon(true);
        reader.start();
        try {
            reader.join(1_000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return !reader.isAlive();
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

    /** Chooses like SameZoneFirst, then holds the dispatcher inside choose until the test opens the gate. */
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
