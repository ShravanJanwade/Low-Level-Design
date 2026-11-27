package hotelbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import hotelbooking.ManualClock;
import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.BookingStatus;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.CancellationPolicy;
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

@DisplayName("Hotel, several desks at once, hidden cases")
class FrontDesksHiddenTest {
    private static final Stay HOLIDAYS = Stay.of("2026-12-24", "2026-12-27");
    private static final PricingPolicy TEN_DOLLARS_A_NIGHT = (type, stay) -> 1_000L * stay.nightCount();

    /** Every desk thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-12-01T09:00:00Z"));

    @Tag("concurrency")
    @Test
    @DisplayName("two desks cancel the same booking at once: one refund, and the other is refused")
    void doubleCancel() throws InterruptedException {
        Gate gate = new Gate();
        CancellationPolicy gatedFullRefund = (booking, today) -> {
            gate.pass();
            return booking.priceCents();
        };
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1), 0, TEN_DOLLARS_A_NIGHT, gatedFullRefund, clock);
        Booking booking = hotel.book("Asha", RoomType.SINGLE, HOLIDAYS);

        Outcomes outcomes = race(gate, List.of(() -> hotel.cancel(booking.id()), () -> hotel.cancel(booking.id())));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.results().size(), "a booking can be refunded only once");
        assertEquals(List.of("IllegalStateException"), outcomes.refusals());
        assertEquals(BookingStatus.CANCELLED, hotel.findBooking(booking.id()).orElseThrow().status());
        hotel.book("Ben", RoomType.SINGLE, HOLIDAYS);
    }

    @Tag("concurrency")
    @Test
    @DisplayName("guests racing for different nights of the one room all get it")
    void differentNights() throws InterruptedException {
        Gate gate = new Gate();
        PricingPolicy gatedPricing = (type, stay) -> {
            gate.pass();
            return 1_000L * stay.nightCount();
        };
        Hotel hotel = new Hotel(Map.of(RoomType.SINGLE, 1), 0, gatedPricing, (booking, today) -> 0, clock);

        Outcomes outcomes = race(gate, List.of(
                () -> hotel.book("Asha", RoomType.SINGLE, Stay.of("2026-12-24", "2026-12-25")),
                () -> hotel.book("Ben", RoomType.SINGLE, Stay.of("2026-12-25", "2026-12-26")),
                () -> hotel.book("Chen", RoomType.SINGLE, Stay.of("2026-12-26", "2026-12-27"))));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(List.of(), outcomes.refusals());
        assertEquals(3, outcomes.results().size(), "no night is shared, so every guest gets the room");
    }

    /** Starts one desk thread per attempt, holds each one at the gate, then lets them all finish. */
    private static Outcomes race(Gate gate, List<Supplier<Object>> attempts) throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Outcomes outcomes = new Outcomes();
        List<Thread> desks = new ArrayList<>();
        try {
            for (Supplier<Object> attempt : attempts) {
                desks.add(startDesk(() -> outcomes.record(attempt)));
            }
            waitUntil(() -> gate.settled(desks), "every desk should be at the gate or waiting for the desk that is");
        } finally {
            gate.open();
        }
        awaitFinished(desks);
        return outcomes;
    }

    /**
     * Holds each desk thread that calls pass() until the test opens it. The hotel calls the policy
     * after its checks and before it records anything, so a hotel with no guard lets every desk pass
     * the checks first. Calls from the test thread itself pass straight through.
     */
    private static final class Gate {
        private final Thread testThread = Thread.currentThread();
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch latch = new CountDownLatch(1);

        void pass() {
            if (Thread.currentThread() == testThread) {
                return;
            }
            arrived.add(Thread.currentThread());
            try {
                latch.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        /** True once every desk is at the gate, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> desks) {
            return desks.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            latch.countDown();
        }
    }

    /** What the desks got back: results, the refusals the rules allow, and anything else. */
    private static final class Outcomes {
        private final Queue<Object> results = new ConcurrentLinkedQueue<>();
        private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        void record(Supplier<Object> attempt) {
            try {
                results.add(attempt.get());
            } catch (NoAvailabilityException | IllegalStateException refused) {
                refusals.add(refused.getClass().getSimpleName());
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        }

        List<Object> results() {
            return List.copyOf(results);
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
