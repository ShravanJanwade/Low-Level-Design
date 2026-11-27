package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import carrental.ManualClock;
import carrental.exception.NoCarAvailableException;
import carrental.model.AddOn;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import carrental.strategy.DailyRates;
import java.time.Instant;
import java.util.AbstractSet;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService with several clerks at once")
class ClerksTest {
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    @Test
    @DisplayName("two clerks reserve the last SUV at once: one gets it and the other is refused")
    void lastSuv() throws InterruptedException {
        RentalService rentals = new RentalService(
                Map.of("CITY", List.of(new Car("KA-03", CarClass.SUV))), new DailyRates(RATES), clock);
        GatedAddOns addOns = new GatedAddOns();
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();

        List<Thread> clerks = List.of(
                startClerk(() -> reserve(rentals, "Asha", addOns, outcomes)),
                startClerk(() -> reserve(rentals, "Ben", addOns, outcomes)));
        try {
            waitUntilSettled(addOns, clerks);
        } finally {
            addOns.open();
        }
        for (Thread clerk : clerks) {
            clerk.join(2_000);
            assertFalse(clerk.isAlive(), "a clerk is still inside the service: is a lock never released?");
        }

        assertEquals(List.of("NoCarAvailableException", "R1"), outcomes.stream().sorted().toList());
    }

    private static void reserve(RentalService rentals, String customer, Set<AddOn> addOns, Queue<String> outcomes) {
        try {
            outcomes.add(rentals.reserve(customer, "CITY", CarClass.SUV, MARCH_2_TO_5, addOns).id());
        } catch (NoCarAvailableException refused) {
            outcomes.add(refused.getClass().getSimpleName());
        } catch (RuntimeException e) {
            outcomes.add(e.toString());
        }
    }

    /**
     * No add-ons at all, but the service copies this set after it has chosen a car, so its iterator
     * holds each clerk at that point until the test opens the gate.
     */
    private static final class GatedAddOns extends AbstractSet<AddOn> {
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Iterator<AddOn> iterator() {
            arrived.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return Collections.emptyIterator();
        }

        @Override
        public int size() {
            return 0;
        }

        boolean settled(List<Thread> clerks) {
            return clerks.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED || state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    private static Thread startClerk(Runnable work) {
        Thread clerk = new Thread(work);
        clerk.setDaemon(true);
        clerk.start();
        return clerk;
    }

    private static void waitUntilSettled(GatedAddOns addOns, List<Thread> clerks) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!addOns.settled(clerks)) {
            if (System.nanoTime() > deadline) {
                fail("every clerk should be choosing a car or waiting for the clerk that is");
            }
            Thread.sleep(1);
        }
    }
}
