package dailygrind.seating;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("ShowSeats")
class ShowSeatsTest {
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
    @DisplayName("a booking from the current version takes the seat and moves the version on")
    void bookFromCurrentVersion() {
        ShowSeats seats = new ShowSeats(10);

        Seats after = seats.book(1, 4, "Ana");

        assertEquals(2, after.version());
        assertEquals(Optional.of("Ana"), seats.current().holderOf(4));
    }

    @Test
    @DisplayName("a booking from an old version is refused and changes nothing")
    void staleBookingRefused() {
        ShowSeats seats = new ShowSeats(10);
        seats.book(1, 4, "Ana");

        assertThrows(StaleVersionException.class, () -> seats.book(1, 5, "Ben"));
        assertEquals(2, seats.current().version());
        assertEquals(Optional.empty(), seats.current().holderOf(5));
    }

    @Test
    @DisplayName("a seat that is already taken is refused, even from the current version")
    void takenSeatRefused() {
        ShowSeats seats = new ShowSeats(10);
        seats.book(1, 4, "Ana");

        assertThrows(SeatTakenException.class, () -> seats.book(2, 4, "Ben"));
        assertEquals(Optional.of("Ana"), seats.current().holderOf(4));
    }

    @Test
    @DisplayName("bookChosen books the seat the chooser picks")
    void bookChosenBooksPick() {
        ShowSeats seats = new ShowSeats(10);
        seats.book(1, 1, "Ana");

        int seat = seats.bookChosen("Ben", Seats::firstFree);

        assertEquals(2, seat);
        assertEquals(Optional.of("Ben"), seats.current().holderOf(2));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a pick that loses the race chooses again from the new seat map")
    void losingPickChoosesAgain() throws InterruptedException {
        ShowSeats seats = new ShowSeats(10);
        PausingChooser anasChooser = new PausingChooser();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicInteger anasSeat = new AtomicInteger();
        Thread ana =
                startDaemon(() -> anasSeat.set(seats.bookChosen("Ana", anasChooser)), problems);
        try {
            anasChooser.awaitPaused();
            Thread ben = startDaemon(() -> seats.book(1, 1, "Ben"), problems);
            waitUntilDoneOrStuck(ben);
            assertFalse(
                    ben.isAlive(),
                    "Ben's booking waited while Ana was still choosing."
                            + " Don't hold a lock while the chooser runs");
        } finally {
            anasChooser.resume();
        }
        join(ana);

        assertEquals(List.of(), List.copyOf(problems));
        Seats now = seats.current();
        assertEquals(Optional.of("Ben"), now.holderOf(1), "Ana's stale pick overwrote Ben's seat");
        assertEquals(2, anasChooser.calls(), "after a conflict, run the chooser on the new map");
        assertEquals(2, anasSeat.get(), "Ana should end up with the next free seat");
        assertEquals(Optional.of("Ana"), now.holderOf(2));
        assertEquals(3, now.version());
    }

    /** Picks the lowest free seat, but pauses inside its first pick until the test resumes it. */
    static final class PausingChooser implements SeatChooser {
        private final CountDownLatch paused = new CountDownLatch(1);
        private final CountDownLatch resumed = new CountDownLatch(1);
        private final AtomicInteger calls = new AtomicInteger();

        @Override
        public int choose(Seats seats) {
            int seat = seats.firstFree();
            if (calls.incrementAndGet() == 1) {
                paused.countDown();
                try {
                    resumed.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return seat;
        }

        void awaitPaused() throws InterruptedException {
            if (!paused.await(5, TimeUnit.SECONDS)) {
                fail("bookChosen never asked the chooser for a seat");
            }
        }

        void resume() {
            resumed.countDown();
        }

        int calls() {
            return calls.get();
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
