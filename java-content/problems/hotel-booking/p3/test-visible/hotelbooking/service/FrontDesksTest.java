package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import hotelbooking.ManualClock;
import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.FlexibleCancellation;
import hotelbooking.strategy.PricingPolicy;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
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

@DisplayName("Hotel, several desks at once")
class FrontDesksTest {
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");

    /** Every desk thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Tag("concurrency")
    @Test
    @DisplayName("two guests race for the last room: one books it and the other is refused")
    void lastRoom() throws InterruptedException {
        GatedPricing pricing = new GatedPricing();
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1), 0, pricing, new FlexibleCancellation(), clock);

        Outcomes outcomes = race(pricing, List.of(
                () -> hotel.book("Asha", RoomType.SINGLE, HOLIDAYS),
                () -> hotel.book("Ben", RoomType.SINGLE, HOLIDAYS)));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.bookings().size(), "exactly one guest may get the last room");
        assertEquals(List.of("NoAvailabilityException"), outcomes.refusals());
        assertEquals(List.of(), hotel.search(HOLIDAYS));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four guests race for three sellable rooms: three book and one is refused")
    void overbookingLimitHolds() throws InterruptedException {
        GatedPricing pricing = new GatedPricing();
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 2), 1, pricing, new FlexibleCancellation(), clock);

        Outcomes outcomes = race(pricing, List.of(
                () -> hotel.book("Asha", RoomType.SINGLE, HOLIDAYS),
                () -> hotel.book("Ben", RoomType.SINGLE, HOLIDAYS),
                () -> hotel.book("Chen", RoomType.SINGLE, HOLIDAYS),
                () -> hotel.book("Dara", RoomType.SINGLE, HOLIDAYS)));

        assertEquals(List.of(), outcomes.problems());
        List<String> ids = outcomes.bookings().stream().map(Booking::id).sorted().toList();
        assertEquals(List.of("B1", "B2", "B3"), ids, "three rooms may be sold, each under its own id");
        assertEquals(List.of("NoAvailabilityException"), outcomes.refusals());
    }

    /** Starts one desk thread per attempt, holds each one inside priceCents, then lets them all finish. */
    private static Outcomes race(GatedPricing pricing, List<Supplier<Booking>> attempts) throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Outcomes outcomes = new Outcomes();
        List<Thread> desks = new ArrayList<>();
        try {
            for (Supplier<Booking> attempt : attempts) {
                desks.add(startDesk(() -> outcomes.record(attempt)));
            }
            waitUntil(() -> pricing.settled(desks), "every desk should be pricing a stay or waiting for the desk that is");
        } finally {
            pricing.open();
        }
        awaitFinished(desks);
        return outcomes;
    }

    /**
     * Prices every night at $10.00, but holds each desk thread inside priceCents until the test opens
     * the gate. A hotel with no guard has already checked the nights by then, so every desk believes
     * a room is free. Calls from the test thread itself pass straight through.
     */
    private static final class GatedPricing implements PricingPolicy {
        private static final long CENTS_PER_NIGHT = 1_000;

        private final Thread testThread = Thread.currentThread();
        private final Set<Thread> priced = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public long priceCents(RoomType type, Stay stay) {
            if (Thread.currentThread() != testThread) {
                priced.add(Thread.currentThread());
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return CENTS_PER_NIGHT * stay.nightCount();
        }

        /** True once every desk has priced its stay, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> desks) {
            return desks.stream().allMatch(t -> priced.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /** What the desks got back: bookings, the refusals the rules allow, and anything else. */
    private static final class Outcomes {
        private final Queue<Booking> bookings = new ConcurrentLinkedQueue<>();
        private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        void record(Supplier<Booking> attempt) {
            try {
                bookings.add(attempt.get());
            } catch (NoAvailabilityException refused) {
                refusals.add(refused.getClass().getSimpleName());
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        }

        List<Booking> bookings() {
            return List.copyOf(bookings);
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

    private static Thread startDesk(Runnable work) {
        Thread desk = new Thread(work);
        desk.setDaemon(true);
        STARTED.add(desk);
        desk.start();
        return desk;
    }

    /** Fails at once, starting no threads, if desks from an earlier run are still stuck inside the hotel. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Desk threads from an earlier run are still stuck inside the hotel: fix that first");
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

    private static void awaitFinished(List<Thread> desks) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread desk : desks) {
            desk.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (desk.isAlive()) {
                fail("A desk is still inside the hotel two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
