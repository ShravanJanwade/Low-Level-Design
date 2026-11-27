package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("OrderNumbers")
class OrderNumbersTest {
    static final Instant MONDAY_8AM = Instant.parse("2026-11-23T08:00:00Z");
    static final LocalDate MONDAY = LocalDate.of(2026, 11, 23);
    static final String TILL_THREAD = "order-numbers-till";
    static final String STUCK_THREAD = TILL_THREAD + "-stuck";

    /** Fails at once, starting no threads, if a till from an earlier test is still stuck. */
    @BeforeEach
    void noTillStillStuck() throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(500);
        for (Thread thread : Thread.getAllStackTraces().keySet()) {
            String name = thread.getName();
            if (name.equals(TILL_THREAD)) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
            if ((name.equals(TILL_THREAD) || name.equals(STUCK_THREAD)) && thread.isAlive()) {
                thread.setName(STUCK_THREAD);
                fail("A till from an earlier test is still stuck inside OrderNumbers, so this test"
                        + " starts no more tills. Fix the first failing test: does a compare-and-set"
                        + " loop keep retrying forever?");
            }
        }
    }

    @Test
    @DisplayName("numbers start at 1 and go up by one")
    void countsUp() throws InterruptedException {
        OrderNumbers numbers = new OrderNumbers(new TestClock(MONDAY_8AM));

        assertEquals(new OrderNumber(MONDAY, 1), callWithin(numbers::next));
        assertEquals(new OrderNumber(MONDAY, 2), callWithin(numbers::next));
        assertEquals(new OrderNumber(MONDAY, 3), callWithin(numbers::next));
    }

    @Test
    @DisplayName("the first order of a new day is number 1 again")
    void startsAgainEachMorning() throws InterruptedException {
        TestClock clock = new TestClock(MONDAY_8AM);
        OrderNumbers numbers = new OrderNumbers(clock);
        callWithin(numbers::next);
        callWithin(numbers::next);

        clock.moveTo(MONDAY_8AM.plus(1, ChronoUnit.DAYS));

        assertEquals(new OrderNumber(MONDAY.plusDays(1), 1), callWithin(numbers::next));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight tills taking 500 numbers each at once get 4000 different numbers, 1 to 4000")
    void manyTillsNoDuplicates() throws InterruptedException {
        OrderNumbers numbers = new OrderNumbers(new TestClock(MONDAY_8AM));
        CountDownLatch start = new CountDownLatch(1);
        List<TillThread<List<OrderNumber>>> tills = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            tills.add(TillThread.start(() -> take(numbers, 500), start));
        }

        start.countDown();
        Set<Integer> seen = new HashSet<>();
        int handedOut = 0;
        for (TillThread<List<OrderNumber>> till : tills) {
            for (OrderNumber number : till.result()) {
                seen.add(number.number());
                handedOut++;
            }
        }

        assertEquals(4000, handedOut);
        assertEquals(4000, seen.size(), "a number was handed out twice");
        assertEquals(4000, seen.stream().mapToInt(Integer::intValue).max().orElse(0), "a number was skipped");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a till that stalls in the middle of next() does not hold up the other tills")
    void stalledTillDoesNotBlockOthers() throws InterruptedException {
        TestClock clock = new TestClock(MONDAY_8AM);
        OrderNumbers numbers = new OrderNumbers(clock);
        clock.pauseNextReading();
        TillThread<OrderNumber> stalled = TillThread.start(numbers::next, null);
        try {
            clock.awaitPaused();
            TillThread<OrderNumber> other = TillThread.start(numbers::next, null);
            waitUntil(other::settled, "the second till should either finish or wait");
            assertTrue(
                    other.finished(),
                    "next() waited for a till that had stalled; with compare-and-set, no till waits for another");
            assertEquals(new OrderNumber(MONDAY, 1), other.result());
        } finally {
            clock.resume();
        }

        assertEquals(new OrderNumber(MONDAY, 2), stalled.result(), "the stalled till should retry and take #2");
    }

    static List<OrderNumber> take(OrderNumbers numbers, int count) {
        List<OrderNumber> taken = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            taken.add(numbers.next());
        }
        return taken;
    }

    /** Makes one call on its own thread and fails, rather than hangs, if it never returns. */
    static <T> T callWithin(Call<T> call) throws InterruptedException {
        return TillThread.start(call, null).result();
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** One call, which may throw. */
    interface Call<T> {
        T run() throws Exception;
    }

    /** A till on its own daemon thread, making one call. */
    static final class TillThread<T> {
        private final Thread thread;
        private final AtomicReference<T> result = new AtomicReference<>();
        private final AtomicReference<Throwable> problem = new AtomicReference<>();
        private volatile boolean asking;

        private TillThread(Call<T> call, CountDownLatch start) {
            thread =
                    new Thread(
                            () -> {
                                try {
                                    if (start != null) {
                                        start.await();
                                    }
                                    asking = true;
                                    result.set(call.run());
                                } catch (Throwable t) {
                                    problem.set(t);
                                }
                            },
                            TILL_THREAD);
            thread.setDaemon(true);
        }

        static <T> TillThread<T> start(Call<T> call, CountDownLatch start) {
            TillThread<T> till = new TillThread<>(call, start);
            till.thread.start();
            return till;
        }

        /** True once the call has returned, or the till is parked waiting inside it. */
        boolean settled() {
            Thread.State state = thread.getState();
            boolean parked =
                    state == Thread.State.BLOCKED
                            || state == Thread.State.WAITING
                            || state == Thread.State.TIMED_WAITING;
            return finished() || (asking && parked);
        }

        boolean finished() {
            return thread.getState() == Thread.State.TERMINATED;
        }

        T result() throws InterruptedException {
            thread.join(2_000);
            if (thread.isAlive()) {
                thread.setName(STUCK_THREAD);
                fail("A till is stuck inside next(). Does a compare-and-set keep failing?");
            }
            if (problem.get() != null) {
                fail("A till's call threw " + problem.get());
            }
            return result.get();
        }
    }

    /** A clock the test can move, and that can make the next reader of the time wait. */
    static final class TestClock extends Clock {
        private volatile Instant now;
        private final AtomicBoolean pauseNext = new AtomicBoolean();
        private final CountDownLatch paused = new CountDownLatch(1);
        private final CountDownLatch resume = new CountDownLatch(1);

        TestClock(Instant start) {
            now = start;
        }

        void moveTo(Instant later) {
            now = later;
        }

        void pauseNextReading() {
            pauseNext.set(true);
        }

        void awaitPaused() throws InterruptedException {
            if (!paused.await(2, TimeUnit.SECONDS)) {
                fail("The till never asked the clock for the date. next() must check today's date on every call.");
            }
        }

        void resume() {
            resume.countDown();
        }

        @Override
        public Instant instant() {
            if (pauseNext.compareAndSet(true, false)) {
                paused.countDown();
                try {
                    resume.await(2, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException("The tests use UTC only");
        }
    }
}
