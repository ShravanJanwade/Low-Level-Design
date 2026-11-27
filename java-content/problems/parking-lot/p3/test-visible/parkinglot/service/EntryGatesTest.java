package parkinglot.service;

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
import parkinglot.ManualClock;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.exception.VehicleAlreadyParkedException;
import parkinglot.model.ParkingFloor;
import parkinglot.model.ParkingSpot;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.strategy.BestFitAllocator;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.SpotAllocator;

@DisplayName("ParkingLot, several gates at once")
class EntryGatesTest {
    private static final FeeStrategy FREE = (ticket, exitTime) -> 0;

    /** Every gate thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    @Tag("concurrency")
    @Test
    @DisplayName("two gates race for the last free spot: one car parks and the other is turned away")
    void lastSpotGoesToOneCar() throws InterruptedException {
        GatedAllocator allocator = new GatedAllocator();
        ParkingLot lot = lot(allocator, SpotSize.COMPACT);
        assertEquals(1, lot.freeSpotCount(SpotSize.COMPACT), "the lot starts with one free spot");

        Outcomes outcomes = race(lot, allocator, List.of(car("NORTH-1"), car("SOUTH-1")));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.tickets().size(), "exactly one car should get the last spot");
        assertEquals(List.of("NoSpotAvailableException"), outcomes.refusals());
        assertEquals(0, lot.freeSpotCount());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four gates park four cars at the same moment, and every car gets its own spot")
    void everyCarGetsItsOwnSpot() throws InterruptedException {
        GatedAllocator allocator = new GatedAllocator();
        ParkingLot lot = lot(allocator, SpotSize.COMPACT, SpotSize.COMPACT, SpotSize.COMPACT, SpotSize.COMPACT);
        assertEquals(4, lot.freeSpotCount(SpotSize.COMPACT), "the lot starts with four free spots");

        Outcomes outcomes =
                race(lot, allocator, List.of(car("NORTH-1"), car("SOUTH-1"), car("EAST-1"), car("WEST-1")));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(List.of(), outcomes.refusals());
        List<String> spots = outcomes.tickets().stream().map(Ticket::spotId).sorted().toList();
        assertEquals(4, Set.copyOf(spots).size(), "a spot was given to two cars: " + spots);
        List<String> ids = outcomes.tickets().stream().map(Ticket::id).sorted().toList();
        assertEquals(4, Set.copyOf(ids).size(), "two cars got the same ticket id: " + ids);
        assertEquals(0, lot.freeSpotCount());
    }

    private ParkingLot lot(SpotAllocator allocator, SpotSize... sizes) {
        return new ParkingLot(List.of(ParkingFloor.of(1, sizes)), allocator, FREE, clock);
    }

    private static Vehicle car(String plate) {
        return new Vehicle(plate, VehicleType.CAR);
    }

    /** Starts one gate thread per vehicle, holds every gate inside findSpot, then lets them all finish. */
    private static Outcomes race(ParkingLot lot, GatedAllocator allocator, List<Vehicle> vehicles)
            throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Outcomes outcomes = new Outcomes();
        List<Thread> gates = new ArrayList<>();
        try {
            for (Vehicle vehicle : vehicles) {
                gates.add(startGate(() -> outcomes.park(lot, vehicle)));
            }
            waitUntil(
                    () -> allocator.settled(gates),
                    "every gate should be choosing a spot or waiting for the gate that is");
        } finally {
            allocator.open();
        }
        awaitFinished(gates);
        return outcomes;
    }

    /**
     * Chooses like BestFitAllocator, then holds the gate inside findSpot until the test opens it. A
     * lot with no guard lets every gate choose the same spot before any of them claims it.
     */
    private static final class GatedAllocator implements SpotAllocator {
        private final SpotAllocator chooser = new BestFitAllocator();
        private final Set<Thread> chosen = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Optional<ParkingSpot> findSpot(Vehicle vehicle, List<ParkingSpot> freeSpots) {
            Optional<ParkingSpot> choice = chooser.findSpot(vehicle, freeSpots);
            chosen.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return choice;
        }

        /** True once every gate has chosen a spot, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> gates) {
            return gates.stream().allMatch(t -> chosen.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /** What the gates got back: tickets, the refusals the rules allow, and anything else. */
    private static final class Outcomes {
        private final Queue<Ticket> tickets = new ConcurrentLinkedQueue<>();
        private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        void park(ParkingLot lot, Vehicle vehicle) {
            try {
                tickets.add(lot.park(vehicle));
            } catch (NoSpotAvailableException | VehicleAlreadyParkedException refused) {
                refusals.add(refused.getClass().getSimpleName());
            } catch (RuntimeException e) {
                problems.add(vehicle.plate() + ": " + e);
            }
        }

        List<Ticket> tickets() {
            return List.copyOf(tickets);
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

    private static Thread startGate(Runnable arrival) {
        Thread gate = new Thread(arrival);
        gate.setDaemon(true);
        STARTED.add(gate);
        gate.start();
        return gate;
    }

    /** Fails at once, starting no threads, if gates from an earlier run are still stuck inside the lot. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Gate threads from an earlier run are still stuck inside the lot: fix that first");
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

    private static void awaitFinished(List<Thread> gates) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread gate : gates) {
            gate.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (gate.isAlive()) {
                fail("A gate is still inside the lot two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
