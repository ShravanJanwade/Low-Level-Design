package movieticketbooking.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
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
import movieticketbooking.ManualClock;
import movieticketbooking.exception.SeatUnavailableException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.BookingStatus;
import movieticketbooking.model.Movie;
import movieticketbooking.model.Screen;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;
import movieticketbooking.strategy.PricingPolicy;

@DisplayName("BookingService, several customers at once, hidden cases")
class TwoUsersHiddenTest {
    private static final Show SHOW = new Show(
            "S1", new Movie("Dune: Part Two", 166), Screen.of("Screen 1", 3, 4, 1), LocalDateTime.parse("2026-03-06T18:00"));

    /** Every customer thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-06T17:00:00Z"));

    @Tag("concurrency")
    @Test
    @DisplayName("two users race for a seat whose hold has just expired, and only one gets it")
    void raceForAnExpiredSeat() throws InterruptedException {
        GatedPricing pricing = new GatedPricing();
        BookingService cinema = cinema(pricing);
        Booking zoe = cinema.hold("S1", List.of("C2"), "zoe");
        clock.advance(Duration.ofMinutes(10));
        assertEquals(12, cinema.availableSeats("S1").size(), "zoe's hold has expired, so every seat is free");

        Outcomes outcomes = race(pricing, List.of(
                () -> cinema.hold("S1", List.of("C2"), "alice"),
                () -> cinema.hold("S1", List.of("C2"), "bob")));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.bookings().size(), "exactly one user may take the expired seat");
        assertEquals(List.of("SeatUnavailableException"), outcomes.refusals());
        assertEquals(BookingStatus.EXPIRED, cinema.booking(zoe.id()).status());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a box-office sale and an online hold race for the same seat, and only one gets it")
    void boxOfficeAgainstOnline() throws InterruptedException {
        GatedPricing pricing = new GatedPricing();
        BookingService cinema = cinema(pricing);
        assertEquals(12, cinema.availableSeats("S1").size(), "every seat starts free");

        Outcomes outcomes = race(pricing, List.of(
                () -> cinema.book("S1", List.of("B2", "B3"), "box office"),
                () -> cinema.hold("S1", List.of("B3"), "alice")));

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, outcomes.bookings().size(), "B3 may go to one customer only");
        assertEquals(List.of("SeatUnavailableException"), outcomes.refusals());
        assertFalse(cinema.availableSeats("S1").contains("B3"));
    }

    private BookingService cinema(PricingPolicy pricing) {
        BookingService cinema = new BookingService(pricing, clock);
        cinema.addShow(SHOW);
        return cinema;
    }

    /** Starts one customer thread per attempt, holds each one inside priceCents, then lets them all finish. */
    private static Outcomes race(GatedPricing pricing, List<Supplier<Booking>> attempts) throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Outcomes outcomes = new Outcomes();
        List<Thread> customers = new ArrayList<>();
        try {
            for (Supplier<Booking> attempt : attempts) {
                customers.add(startCustomer(() -> outcomes.record(attempt)));
            }
            waitUntil(
                    () -> pricing.settled(customers),
                    "every user should be pricing seats or waiting for the user who is");
        } finally {
            pricing.open();
        }
        awaitFinished(customers);
        return outcomes;
    }

    /**
     * Prices every seat at $10.00, then holds each customer thread inside priceCents until the test
     * opens the gate. A service with no guard has already checked the seats by then, so every
     * customer believes the seats are free. Calls from the test thread itself pass straight through.
     */
    private static final class GatedPricing implements PricingPolicy {
        private static final long CENTS_PER_SEAT = 1000;

        private final Thread testThread = Thread.currentThread();
        private final Set<Thread> priced = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public long priceCents(Show show, List<Seat> seats) {
            if (Thread.currentThread() != testThread) {
                priced.add(Thread.currentThread());
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return CENTS_PER_SEAT * seats.size();
        }

        /** True once every customer has priced its seats, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> customers) {
            return customers.stream().allMatch(t -> priced.contains(t) || waiting(t) || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /** What the customers got back: bookings, the refusals the rules allow, and anything else. */
    private static final class Outcomes {
        private final Queue<Booking> bookings = new ConcurrentLinkedQueue<>();
        private final Queue<String> refusals = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        void record(Supplier<Booking> attempt) {
            try {
                bookings.add(attempt.get());
            } catch (SeatUnavailableException refused) {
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

    private static Thread startCustomer(Runnable attempt) {
        Thread customer = new Thread(attempt);
        customer.setDaemon(true);
        STARTED.add(customer);
        customer.start();
        return customer;
    }

    /** Fails at once, starting no threads, if customers from an earlier run are still stuck in the service. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Customer threads from an earlier run are still stuck inside the service: fix that first");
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

    private static void awaitFinished(List<Thread> customers) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread customer : customers) {
            customer.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (customer.isAlive()) {
                fail("A customer is still inside the service two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
