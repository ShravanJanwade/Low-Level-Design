package dailygrind.tickets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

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

@DisplayName("TicketService")
class TicketServiceTest {
    private static final Map<String, Integer> SHOWS = Map.of("jazz", 40, "poetry", 30);
    private static final String THREAD_PREFIX = "ticket-test-";
    private static final AtomicInteger THREADS_STARTED = new AtomicInteger();
    private static final Set<Thread> STUCK = ConcurrentHashMap.newKeySet();

    @BeforeEach
    void failIfAnEarlierBookingIsStuck() throws InterruptedException {
        assertNoStuckThreads();
    }

    @Test
    @DisplayName("sells a free seat and prints one ticket for it")
    void sellsFreeSeat() {
        HeldPrinter printer = new HeldPrinter(null);
        TicketService service = new TicketService(SHOWS, printer);

        assertTrue(service.book("jazz", 7, "Ana"));
        assertEquals(List.of(new Ticket("jazz", 7, "Ana")), List.copyOf(printer.printed));
    }

    @Test
    @DisplayName("refuses a seat that is already sold, and prints nothing more")
    void refusesSoldSeat() {
        HeldPrinter printer = new HeldPrinter(null);
        TicketService service = new TicketService(SHOWS, printer);
        service.book("jazz", 7, "Ana");

        assertFalse(service.book("jazz", 7, "Ben"));
        assertEquals(1, printer.printed.size());
    }

    @Test
    @DisplayName("counts the seats left for each show separately")
    void seatsLeftPerShow() {
        TicketService service = new TicketService(SHOWS, new HeldPrinter(null));
        service.book("jazz", 1, "Ana");
        service.book("jazz", 2, "Ana");
        service.book("poetry", 1, "Ben");

        assertEquals(38, service.seatsLeft("jazz"));
        assertEquals(29, service.seatsLeft("poetry"));
    }

    @Test
    @DisplayName("rejects an unknown show and a seat the show does not have")
    void rejectsBadSeats() {
        TicketService service = new TicketService(SHOWS, new HeldPrinter(null));

        assertThrows(IllegalArgumentException.class, () -> service.book("opera", 1, "Ana"));
        assertThrows(IllegalArgumentException.class, () -> service.book("poetry", 31, "Ana"));
        assertThrows(IllegalArgumentException.class, () -> service.book("poetry", 0, "Ana"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a booking for one show goes through while another show's ticket is printing")
    void showsDoNotWaitForEachOther() throws InterruptedException {
        HeldPrinter printer = new HeldPrinter("jazz");
        TicketService service = new TicketService(SHOWS, printer);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicBoolean benGotSeat = new AtomicBoolean();
        Thread ana = startDaemon(() -> service.book("jazz", 1, "Ana"), problems);
        try {
            printer.awaitHeld();
            Thread ben =
                    startDaemon(() -> benGotSeat.set(service.book("poetry", 1, "Ben")), problems);
            waitUntilDoneOrStuck(ben);
            assertFalse(
                    ben.isAlive(),
                    "Ben's poetry booking waited while a jazz ticket was printing:"
                            + " one lock still covers every show");
        } finally {
            printer.release();
        }
        join(ana);

        assertTrue(benGotSeat.get(), "Ben should get poetry seat 1");
        assertEquals(List.of(), List.copyOf(problems));
    }

    /** Prints at once, except the first ticket for one show, which waits inside print(). */
    static final class HeldPrinter implements TicketPrinter {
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
    interface Work {
        void run() throws Exception;
    }

    static Thread startDaemon(Work work, Queue<String> problems) {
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

    /** Fails at once if a thread from an earlier test is still stuck, instead of starting more. */
    static void assertNoStuckThreads() throws InterruptedException {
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

    /** Returns once the thread has finished, or has stayed blocked or waiting for 10 ms. */
    static void waitUntilDoneOrStuck(Thread thread) {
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

    static void join(Thread thread) throws InterruptedException {
        thread.join(5_000);
        assertFalse(thread.isAlive(), "a booking never finished");
    }
}
