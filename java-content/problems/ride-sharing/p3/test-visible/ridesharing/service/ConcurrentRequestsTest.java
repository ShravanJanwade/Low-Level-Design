package ridesharing.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import ridesharing.ManualClock;
import ridesharing.exception.NoDriverAvailableException;
import ridesharing.exception.RiderAlreadyOnTripException;
import ridesharing.model.Driver;
import ridesharing.model.Location;
import ridesharing.model.Tariff;
import ridesharing.model.Trip;
import ridesharing.strategy.MatchingStrategy;
import ridesharing.strategy.NearestDriverMatcher;
import ridesharing.strategy.SurgePricing;

@DisplayName("RideService, riders requesting at once")
class ConcurrentRequestsTest {
    private static final Tariff TARIFF = new Tariff(250, 100, 20);
    /** A different surge for each count of busy drivers, so every quote shows what its rider saw. */
    private static final SurgePricing SURGE_BY_BUSY_DRIVERS = (freeDrivers, busyDrivers) -> 100 + 10 * busyDrivers;
    private static final Location PICKUP = new Location(0, 0);
    private static final Location DROPOFF = new Location(5, 5);

    /** Every rider thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    @Tag("concurrency")
    @Test
    @DisplayName("two riders race for the only free driver: one is matched and the other is turned away")
    void onlyDriverGoesToOneRider() throws InterruptedException {
        GatedMatcher matcher = new GatedMatcher();
        RideService rides = rides(matcher, 1);

        Outcomes outcomes = race(rides, matcher, List.of("R1", "R2"));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.trips().size(), "exactly one rider should get the only driver");
        assertEquals(List.of("NoDriverAvailableException"), outcomes.refusals());
        assertEquals(0, rides.availableDriverCount());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four riders request at the same moment, and each gets a different driver")
    void everyRiderGetsTheirOwnDriver() throws InterruptedException {
        GatedMatcher matcher = new GatedMatcher();
        RideService rides = rides(matcher, 4);

        Outcomes outcomes = race(rides, matcher, List.of("R1", "R2", "R3", "R4"));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(List.of(), outcomes.refusals());
        List<String> drivers = outcomes.trips().stream().map(Trip::driverId).sorted().toList();
        assertEquals(List.of("D1", "D2", "D3", "D4"), drivers, "a driver was given to two riders");
        List<String> ids = outcomes.trips().stream().map(Trip::id).sorted().toList();
        assertEquals(List.of("T1", "T2", "T3", "T4"), ids, "two riders got the same trip id");
        assertEquals(0, rides.availableDriverCount());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("riders matched at once are each quoted a surge that counts the riders matched before them")
    void eachQuoteCountsEarlierMatches() throws InterruptedException {
        GatedMatcher matcher = new GatedMatcher();
        RideService rides = rides(matcher, 3);

        Outcomes outcomes = race(rides, matcher, List.of("R1", "R2", "R3"));

        assertEquals(List.of(), outcomes.problems());
        List<Integer> surges = outcomes.trips().stream().map(Trip::surgePercent).sorted().toList();
        assertEquals(List.of(100, 110, 120), surges, "the three riders should see 0, 1 and 2 busy drivers");
    }

    /** A service with drivers D1, D2 and so on at (0, 0), (1, 0) and so on: D1 is nearest the pickup. */
    private RideService rides(MatchingStrategy matcher, int drivers) {
        RideService rides = new RideService(matcher, SURGE_BY_BUSY_DRIVERS, TARIFF, clock);
        for (int i = 1; i <= drivers; i++) {
            rides.addDriver("D" + i, new Location(i - 1, 0));
        }
        return rides;
    }

    /** Starts one thread per rider, holds every rider inside match, then lets them all finish. */
    private static Outcomes race(RideService rides, GatedMatcher matcher, List<String> riders)
            throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Outcomes outcomes = new Outcomes();
        List<Thread> threads = new ArrayList<>();
        try {
            for (String rider : riders) {
                threads.add(startRider(() -> outcomes.request(rides, rider)));
            }
            waitUntil(
                    () -> matcher.settled(threads),
                    "every rider should be choosing a driver or waiting for the rider who is");
        } finally {
            matcher.open();
        }
        awaitFinished(threads);
        return outcomes;
    }

    /**
     * Chooses like NearestDriverMatcher, then holds the rider's thread inside match until the test
     * opens the gate. A service with no guard lets every rider choose the same driver before any of
     * them claims one.
     */
    private static final class GatedMatcher implements MatchingStrategy {
        private final MatchingStrategy chooser = new NearestDriverMatcher();
        private final Set<Thread> chosen = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Optional<Driver> match(Location pickup, List<Driver> freeDrivers) {
            Optional<Driver> choice = chooser.match(pickup, freeDrivers);
            chosen.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return choice;
        }

        /** True once every rider has chosen a driver, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> riders) {
            return riders.stream().allMatch(t -> chosen.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /** What the riders got back: trips, the refusals the rules allow, and anything else. */
    private static final class Outcomes {
        private final Queue<Trip> trips = new ConcurrentLinkedQueue<>();
        private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        void request(RideService rides, String riderId) {
            try {
                trips.add(rides.requestRide(riderId, PICKUP, DROPOFF));
            } catch (NoDriverAvailableException | RiderAlreadyOnTripException refused) {
                refusals.add(refused.getClass().getSimpleName());
            } catch (RuntimeException e) {
                problems.add(riderId + ": " + e);
            }
        }

        List<Trip> trips() {
            return List.copyOf(trips);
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
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }

    private static Thread startRider(Runnable request) {
        Thread rider = new Thread(request);
        rider.setDaemon(true);
        STARTED.add(rider);
        rider.start();
        return rider;
    }

    /** Fails at once, starting no threads, if riders from an earlier run are still stuck in the service. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Rider threads from an earlier run are still stuck inside the service: fix that first");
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

    private static void awaitFinished(List<Thread> riders) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread rider : riders) {
            rider.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (rider.isAlive()) {
                fail("A rider is still inside the service two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
