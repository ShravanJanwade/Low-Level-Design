package dailygrind.workshops;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicIntegerArray;
import java.util.concurrent.atomic.AtomicReferenceArray;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("BookingService")
class BookingServiceTest {
    static final List<String> SEATS = List.of("A1", "A2", "B1", "B2", "W1");
    static final long PRICE = 1_500;

    @Test
    @DisplayName("a free seat can be booked, and the customer is charged once")
    void bookFreeSeat() {
        GatedGateway gateway = new GatedGateway();
        BookingService service = new BookingService(SEATS, PRICE, gateway);

        Booking booking = service.book("A1", "Maya");

        assertEquals(new Booking("B1", "A1", "Maya", PRICE), booking);
        assertEquals(List.of("Maya 1500 B1"), List.copyOf(gateway.charged));
    }

    @Test
    @DisplayName("a seat that is already booked is refused with SeatTakenException")
    void takenSeat() {
        BookingService service = new BookingService(SEATS, PRICE, new GatedGateway());
        service.book("A1", "Maya");

        assertThrows(SeatTakenException.class, () -> service.book("A1", "Sam"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two customers booking the same seat at the same moment: exactly one gets it")
    void sameSeatAtOnce() throws InterruptedException {
        GatedGateway gateway = new GatedGateway();
        BookingService service = warmedUp(gateway);

        List<Outcome> outcomes = race(service, gateway, "A1", "Maya", "A1", "Sam");

        long sold = outcomes.stream().filter(outcome -> outcome.booking() != null).count();
        assertEquals(1, sold, "Seat A1 was sold " + sold + " times: " + outcomes);
        Outcome refused = outcomes.stream().filter(o -> o.booking() == null).findFirst().orElseThrow();
        assertInstanceOf(SeatTakenException.class, refused.error(), "The other customer: " + refused);
        assertEquals(2 * PRICE, service.takingsCents(), "Takings should count W1 and one A1 booking");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two customers booking different seats at the same moment get different references")
    void differentSeatsAtOnce() throws InterruptedException {
        GatedGateway gateway = new GatedGateway();
        BookingService service = warmedUp(gateway);

        List<Outcome> outcomes = race(service, gateway, "A1", "Maya", "B2", "Sam");

        Booking maya = outcomes.get(0).booking();
        Booking sam = outcomes.get(1).booking();
        if (maya == null || sam == null) {
            fail("Both seats were free, so both bookings should succeed: " + outcomes);
        }
        assertNotEquals(maya.reference(), sam.reference(), "Two bookings share " + sam.reference());
        assertEquals(3 * PRICE, service.takingsCents(), "Takings should count W1, A1 and B2");
    }

    /** What one customer's request ended with: a booking, or the exception it threw. */
    record Outcome(Booking booking, RuntimeException error) {
        @Override
        public String toString() {
            return booking != null ? booking.toString() : String.valueOf(error);
        }
    }

    /** A card provider the test controls: once gated, each charge waits until the gate opens. */
    static final class GatedGateway implements PaymentGateway {
        final CountDownLatch gate = new CountDownLatch(1);
        final Set<Thread> charging = ConcurrentHashMap.newKeySet();
        final Queue<String> charged = new ConcurrentLinkedQueue<>();
        volatile boolean gated;

        @Override
        public void charge(String customer, long amountCents, String reference) {
            if (gated) {
                charging.add(Thread.currentThread());
                awaitGate();
            }
            charged.add(customer + " " + amountCents + " " + reference);
        }

        private void awaitGate() {
            try {
                if (!gate.await(5, TimeUnit.SECONDS)) {
                    throw new IllegalStateException("the test never opened the gate");
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException("interrupted while charging", e);
            }
        }
    }

    /** A service that has made one booking and refused one, so every class it uses is loaded. */
    static BookingService warmedUp(GatedGateway gateway) {
        BookingService service = new BookingService(SEATS, PRICE, gateway);
        service.book("W1", "Warm-up");
        try {
            service.book("W1", "Warm-up");
        } catch (SeatTakenException expected) {
            // The refusal has run once too.
        }
        gateway.gated = true;
        return service;
    }

    /** Starts one customer per seat-and-name pair at the same moment; returns how each ended. */
    static List<Outcome> race(BookingService service, GatedGateway gateway, String... pairs)
            throws InterruptedException {
        int count = pairs.length / 2;
        CountDownLatch start = new CountDownLatch(1);
        AtomicIntegerArray asking = new AtomicIntegerArray(count);
        AtomicReferenceArray<Outcome> outcomes = new AtomicReferenceArray<>(count);
        List<Thread> customers = new ArrayList<>();
        try {
            for (int i = 0; i < count; i++) {
                int slot = i;
                String seat = pairs[2 * i];
                String name = pairs[2 * i + 1];
                customers.add(
                        startDaemon(
                                () -> {
                                    start.await();
                                    asking.set(slot, 1);
                                    try {
                                        outcomes.set(slot, new Outcome(service.book(seat, name), null));
                                    } catch (RuntimeException e) {
                                        outcomes.set(slot, new Outcome(null, e));
                                    }
                                }));
            }
        } finally {
            start.countDown();
        }
        try {
            waitUntilSteady(
                    () -> settled(customers, asking, gateway),
                    "each customer should be charging, waiting inside book(), or finished");
        } finally {
            gateway.gate.countDown();
            finish(customers);
        }
        for (Thread customer : customers) {
            assertFalse(customer.isAlive(), "a customer is stuck inside book()");
        }
        List<Outcome> results = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            results.add(outcomes.get(i));
        }
        return results;
    }

    /** A customer's work, which may be interrupted while it waits for the start. */
    interface Work {
        void run() throws InterruptedException;
    }

    static Thread startDaemon(Work work) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (InterruptedException e) {
                                Thread.currentThread().interrupt();
                            }
                        });
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    /** True once every customer is inside charge, blocked or parked inside book(), or done. */
    static boolean settled(List<Thread> customers, AtomicIntegerArray asking, GatedGateway gateway) {
        for (int i = 0; i < customers.size(); i++) {
            Thread customer = customers.get(i);
            boolean charging = gateway.charging.contains(customer);
            boolean waiting = asking.get(i) == 1 && stuck(customer);
            if (customer.isAlive() && !charging && !waiting) {
                return false;
            }
        }
        return true;
    }

    static boolean stuck(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }

    /** Waits until the condition holds on two checks in a row, so a passing moment does not count. */
    static void waitUntilSteady(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        int inARow = 0;
        while (inARow < 2) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            inARow = condition.getAsBoolean() ? inARow + 1 : 0;
            Thread.sleep(1);
        }
    }

    /** Waits up to five seconds for every customer, then interrupts any still running. */
    static void finish(List<Thread> customers) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread customer : customers) {
            customer.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
        }
        for (Thread customer : customers) {
            if (customer.isAlive()) {
                customer.interrupt();
            }
        }
    }
}
