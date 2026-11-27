package dailygrind.tickets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("TicketService, hidden cases")
class TicketServiceHiddenTest {
    private static final Map<String, Integer> SHOWS = Map.of("jazz", 40, "poetry", 30);
    private static final String THREAD_PREFIX = "ticket-test-";
    private static final AtomicInteger THREADS_STARTED = new AtomicInteger();
    private static final Set<Thread> STUCK = ConcurrentHashMap.newKeySet();

    /** Fails at once if a thread from an earlier test is still stuck, instead of starting more. */
    @BeforeEach
    void failIfAnEarlierBookingIsStuck() throws InterruptedException {
        for (Thread thread : Thread.getAllStackTraces().keySet()) {
            if (!thread.getName().startsWith(THREAD_PREFIX)) {
                continue;
            }
            if (!STUCK.contains(thread)) {
                thread.join(200);
            }
            if (thread.isAlive()) {
                STUCK.add(thread);
            }
            assertFalse(
                    thread.isAlive(),
                    "A booking from an earlier test is still stuck ("
                            + thread.getState()
                            + "). Fix that first: look for a lock that is never released.");
        }
    }

    @Test
    @DisplayName("rejects a show with no seats")
    void rejectsEmptyShow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new TicketService(Map.of("jazz", 0), new HeldPrinter(null)));
    }

    @Test
    @DisplayName("rejects a booking with no customer")
    void rejectsMissingCustomer() {
        TicketService service = new TicketService(SHOWS, new HeldPrinter(null));

        assertThrows(NullPointerException.class, () -> service.book("jazz", 1, null));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a second customer cannot get a seat whose ticket is still printing")
    void seatIsSoldOnce() throws InterruptedException {
        HeldPrinter printer = new HeldPrinter("jazz");
        TicketService service = new TicketService(SHOWS, printer);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicBoolean anaGotSeat = new AtomicBoolean();
        AtomicBoolean cyGotSeat = new AtomicBoolean();
        Thread ana = startDaemon(() -> anaGotSeat.set(service.book("jazz", 1, "Ana")), problems);
        Thread cy;
        try {
            printer.awaitHeld();
            cy = startDaemon(() -> cyGotSeat.set(service.book("jazz", 1, "Cy")), problems);
            waitUntilDoneOrStuck(cy);
        } finally {
            printer.release();
        }
        join(ana);
        join(cy);

        assertTrue(anaGotSeat.get(), "Ana asked first, so jazz seat 1 is hers");
        assertFalse(cyGotSeat.get(), "jazz seat 1 was sold twice");
        assertEquals(List.of(new Ticket("jazz", 1, "Ana")), List.copyOf(printer.printed));
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two bookings for the same show take turns, so its tickets print in sale order")
    void sameShowTakesTurns() throws InterruptedException {
        HeldPrinter printer = new HeldPrinter("jazz");
        TicketService service = new TicketService(SHOWS, printer);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Thread ana = startDaemon(() -> service.book("jazz", 1, "Ana"), problems);
        Thread cy;
        try {
            printer.awaitHeld();
            cy = startDaemon(() -> service.book("jazz", 2, "Cy"), problems);
            waitUntilDoneOrStuck(cy);
            assertTrue(
                    cy.isAlive(),
                    "Cy's jazz booking finished while Ana's jazz ticket was still printing."
                            + " Hold the show's lock while you print");
        } finally {
            printer.release();
        }
        join(ana);
        join(cy);

        assertEquals(
                List.of(new Ticket("jazz", 1, "Ana"), new Ticket("jazz", 2, "Cy")),
                List.copyOf(printer.printed));
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight customers race for one seat: exactly one gets it, and one ticket prints")
    void raceForOneSeat() throws InterruptedException {
        HeldPrinter printer = new HeldPrinter(null);
        TicketService service = new TicketService(SHOWS, printer);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicInteger winners = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> customers = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            String name = "customer " + i;
            customers.add(
                    startDaemon(
                            () -> {
                                start.await();
                                if (service.book("poetry", 12, name)) {
                                    winners.incrementAndGet();
                                }
                            },
                            problems));
        }

        start.countDown();
        for (Thread customer : customers) {
            join(customer);
        }

        assertEquals(1, winners.get(), "poetry seat 12 must be sold exactly once");
        assertEquals(1, printer.printed.size());
        assertEquals(List.of(), List.copyOf(problems));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four tills selling two shows at once sell every seat exactly once")
    void everySeatOnce() throws InterruptedException {
        HeldPrinter printer = new HeldPrinter(null);
        TicketService service = new TicketService(SHOWS, printer);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicInteger sold = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (String show : List.of("jazz", "jazz", "poetry", "poetry")) {
            String till = "till " + tills.size();
            tills.add(
                    startDaemon(
                            () -> {
                                start.await();
                                for (int seat = 1; seat <= SHOWS.get(show); seat++) {
                                    if (service.book(show, seat, till)) {
                                        sold.incrementAndGet();
                                    }
                                }
                            },
                            problems));
        }

        start.countDown();
        for (Thread till : tills) {
            join(till);
        }

        Set<String> printedSeats = new HashSet<>();
        for (Ticket ticket : printer.printed) {
            String seat = ticket.show() + " " + ticket.seat();
            assertTrue(printedSeats.add(seat), seat + " printed twice");
        }
        assertEquals(70, sold.get(), "40 jazz seats and 30 poetry seats, each sold once");
        assertEquals(70, printedSeats.size());
        assertEquals(0, service.seatsLeft("jazz"));
        assertEquals(0, service.seatsLeft("poetry"));
        assertEquals(List.of(), List.copyOf(problems));
    }

    /** Prints at once, except the first ticket for one show, which waits inside print(). */
    private static final class HeldPrinter implements TicketPrinter {
        final Queue<Ticket> printed = new ConcurrentLinkedQueue<>();
        private final String heldShow;
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch released = new CountDownLatch(1);

        HeldPrinter(String heldShow) {
            this.heldShow = heldShow;
        }

        @Override
        public void print(Ticket ticket) {
            if (ticket.show().equals(heldShow) && held.getCount() > 0) {
                held.countDown();
                try {
                    released.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            printed.add(ticket);
        }

        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("The first " + heldShow + " ticket never reached the printer");
            }
        }

        void release() {
            released.countDown();
        }
    }

    /** Work a customer's thread does, which may throw; anything it throws is a problem. */
    private interface Work {
        void run() throws Exception;
    }

    private static Thread startDaemon(Work work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (Exception e) {
                                problems.add(e.toString());
                            }
                        },
                        THREAD_PREFIX + THREADS_STARTED.incrementAndGet());
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    /** Returns once the thread has finished, or has stayed blocked or waiting for 10 ms. */
    private static void waitUntilDoneOrStuck(Thread thread) {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        long stuckSince = 0;
        boolean stuck = false;
        while (thread.isAlive() && System.nanoTime() < deadline) {
            Thread.State state = thread.getState();
            boolean waiting =
                    state == Thread.State.BLOCKED
                            || state == Thread.State.WAITING
                            || state == Thread.State.TIMED_WAITING;
            long now = System.nanoTime();
            if (!waiting) {
                stuck = false;
            } else if (!stuck) {
                stuck = true;
                stuckSince = now;
            } else if (now - stuckSince > TimeUnit.MILLISECONDS.toNanos(10)) {
                return;
            }
            Thread.yield();
        }
    }

    private static void join(Thread thread) throws InterruptedException {
        thread.join(5_000);
        assertFalse(thread.isAlive(), "a booking never finished");
    }
}
