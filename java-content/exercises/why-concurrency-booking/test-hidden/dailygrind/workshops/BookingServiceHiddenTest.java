package dailygrind.workshops;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("BookingService, hidden cases")
class BookingServiceHiddenTest {
    private static final List<String> SEATS = List.of("A1", "A2", "B1", "B2");
    private static final long PRICE = 1_500;
    private static final int CUSTOMERS = 8;

    @Test
    @DisplayName("a declined card books nothing, and the seat stays free for the next customer")
    void declinedCard() {
        PaymentGateway declinesMaya =
                (customer, amountCents, reference) -> {
                    if (customer.equals("Maya")) {
                        throw new IllegalStateException("card declined");
                    }
                };
        BookingService service = new BookingService(SEATS, PRICE, declinesMaya);

        assertThrows(IllegalStateException.class, () -> service.book("A1", "Maya"));
        assertTrue(service.bookingFor("A1").isEmpty(), "A declined card must not keep the seat");
        assertEquals(0, service.takingsCents());
        assertEquals("Sam", service.book("A1", "Sam").customer());
    }

    @Test
    @DisplayName("references count up from B1, one per booking")
    void referencesCountUp() {
        BookingService service = new BookingService(SEATS, PRICE, (c, a, r) -> {});

        List<String> references =
                List.of(
                        service.book("A1", "Maya").reference(),
                        service.book("A2", "Sam").reference(),
                        service.book("B1", "Ada").reference());

        assertEquals(List.of("B1", "B2", "B3"), references);
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight customers race for four seats: each seat is sold once, and the takings match")
    void eightCustomersFourSeats() throws InterruptedException {
        BookingService service = new BookingService(SEATS, PRICE, (c, a, r) -> {});
        Queue<Booking> booked = new ConcurrentLinkedQueue<>();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> customers = new ArrayList<>();
        try {
            for (int i = 0; i < CUSTOMERS; i++) {
                int first = i;
                customers.add(
                        startDaemon(
                                () -> tryEverySeat(service, start, first, booked, problems),
                                problems));
            }
        } finally {
            start.countDown();
        }
        finish(customers);

        for (Thread customer : customers) {
            assertFalse(customer.isAlive(), "a customer is stuck inside book()");
        }
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(SEATS.size(), booked.size(), "Sold: " + booked);
        Set<String> references = booked.stream().map(Booking::reference).collect(Collectors.toSet());
        assertEquals(Set.of("B1", "B2", "B3", "B4"), references);
        assertEquals(SEATS.size() * PRICE, service.takingsCents());
        for (String seat : SEATS) {
            assertTrue(service.bookingFor(seat).isPresent(), seat + " should be booked");
        }
    }

    private static void tryEverySeat(
            BookingService service,
            CountDownLatch start,
            int first,
            Queue<Booking> booked,
            Queue<String> problems)
            throws InterruptedException {
        start.await();
        for (int n = 0; n < SEATS.size(); n++) {
            String seat = SEATS.get((first + n) % SEATS.size());
            try {
                booked.add(service.book(seat, "Customer " + first));
            } catch (SeatTakenException expected) {
                // Someone else got this seat first, which is fine.
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        }
    }

    /** A customer's work, which may be interrupted while it waits for the start. */
    private interface Work {
        void run() throws InterruptedException;
    }

    private static Thread startDaemon(Work work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (InterruptedException e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    /** Waits up to five seconds for every customer, then interrupts any still running. */
    private static void finish(List<Thread> customers) throws InterruptedException {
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
