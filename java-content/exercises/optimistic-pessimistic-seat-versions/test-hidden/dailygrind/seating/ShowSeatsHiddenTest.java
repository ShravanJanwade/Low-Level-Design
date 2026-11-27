package dailygrind.seating;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("ShowSeats, hidden cases")
class ShowSeatsHiddenTest {
    private static final String THREAD_PREFIX = "seat-test-";
    private static final AtomicInteger THREADS_STARTED = new AtomicInteger();
    private static final Set<Thread> STUCK = ConcurrentHashMap.newKeySet();

    /** Fails at once if a thread from an earlier test is still running, rather than add more. */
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
                    "A booking from an earlier test is still running ("
                            + thread.getState()
                            + "). Fix that first: does a retry loop ever stop?");
        }
    }

    @Test
    @DisplayName("the version goes up by exactly one for each booking")
    void versionCountsBookings() {
        ShowSeats seats = new ShowSeats(10);

        seats.book(1, 3, "Ana");
        seats.bookChosen("Ben", Seats::firstFree);
        seats.book(3, 9, "Cy");

        assertEquals(4, seats.current().version());
    }

    @Test
    @DisplayName("bookChosen lets a sold-out show's exception through instead of looping")
    void soldOutPassesThrough() {
        ShowSeats seats = new ShowSeats(1);
        seats.book(1, 1, "Ana");

        assertThrows(IllegalStateException.class, () -> seats.bookChosen("Ben", Seats::firstFree));
        assertEquals(2, seats.current().version());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight customers pick at once: everyone gets a different seat")
    void eightCustomersAtOnce() throws InterruptedException {
        ShowSeats seats = new ShowSeats(20);
        Map<String, Integer> got = new ConcurrentHashMap<>();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> customers = new ArrayList<>();
        for (int i = 1; i <= 8; i++) {
            String name = "customer " + i;
            customers.add(
                    startDaemon(
                            () -> {
                                start.await();
                                got.put(name, seats.bookChosen(name, Seats::firstFree));
                            },
                            problems));
        }

        start.countDown();
        for (Thread customer : customers) {
            join(customer);
        }

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(Set.of(1, 2, 3, 4, 5, 6, 7, 8), new TreeSet<>(got.values()));
        assertEquals(9, seats.current().version(), "eight bookings, so eight new versions");
        got.forEach((name, seat) -> assertEquals(name, seats.current().holderOf(seat).orElse("")));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four tills book a hundred seats at once and no booking is lost")
    void noBookingLost() throws InterruptedException {
        ShowSeats seats = new ShowSeats(100);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 1; i <= 4; i++) {
            String till = "till " + i;
            tills.add(
                    startDaemon(
                            () -> {
                                start.await();
                                for (int sale = 0; sale < 25; sale++) {
                                    seats.bookChosen(till, Seats::firstFree);
                                }
                            },
                            problems));
        }

        start.countDown();
        for (Thread till : tills) {
            join(till);
        }

        assertEquals(List.of(), List.copyOf(problems));
        Seats now = seats.current();
        assertEquals(101, now.version(), "a hundred bookings, so a hundred new versions");
        assertEquals(100, now.holders().size(), "every booking should hold a seat");
        for (int i = 1; i <= 4; i++) {
            String till = "till " + i;
            long held = now.holders().values().stream().filter(till::equals).count();
            assertEquals(25, held, till + " made 25 bookings");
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

    private static void join(Thread thread) throws InterruptedException {
        thread.join(5_000);
        assertFalse(thread.isAlive(), "a booking never finished");
    }
}
