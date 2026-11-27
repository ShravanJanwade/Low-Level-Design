package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("OrderNumbers, hidden cases")
class OrderNumbersHiddenTest {
    private static final Instant MONDAY_8AM = Instant.parse("2026-11-23T08:00:00Z");
    private static final LocalDate MONDAY = LocalDate.of(2026, 11, 23);
    private static final LocalDate TUESDAY = MONDAY.plusDays(1);
    private static final String TILL_THREAD = "order-numbers-till";
    private static final String STUCK_THREAD = TILL_THREAD + "-stuck";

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
    @DisplayName("rejects a missing clock")
    void missingClock() {
        assertThrows(NullPointerException.class, () -> new OrderNumbers(null));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a till that stalled takes the next free number when it wakes, never one already handed out")
    void stalledTillRetries() throws InterruptedException {
        TestClock clock = new TestClock(MONDAY_8AM);
        OrderNumbers numbers = new OrderNumbers(clock);
        callWithin(numbers::next); // #1

        TillThread<OrderNumber> stalled;
        TillThread<OrderNumber> other;
        clock.pauseNextReading();
        stalled = TillThread.start(numbers::next);
        try {
            clock.awaitPaused();
            other = TillThread.start(numbers::next);
            waitUntil(other::settled, "the second till should either finish or wait");
        } finally {
            clock.resume();
        }

        assertEquals(new OrderNumber(MONDAY, 2), other.result(), "the till that never stalled should get #2");
        assertEquals(new OrderNumber(MONDAY, 3), stalled.result(), "the stalled till should retry and take #3");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("tills racing over midnight hand out the new day's number 1 exactly once")
    void raceOverMidnight() throws InterruptedException {
        TestClock clock = new TestClock(MONDAY_8AM);
        OrderNumbers numbers = new OrderNumbers(clock);
        for (int i = 0; i < 5; i++) {
            callWithin(numbers::next);
        }
        clock.moveTo(MONDAY_8AM.plus(1, ChronoUnit.DAYS));

        TillThread<OrderNumber> stalled;
        TillThread<OrderNumber> other;
        clock.pauseNextReading();
        stalled = TillThread.start(numbers::next);
        try {
            clock.awaitPaused();
            other = TillThread.start(numbers::next);
            waitUntil(other::settled, "the second till should either finish or wait");
        } finally {
            clock.resume();
        }

        assertEquals(new OrderNumber(TUESDAY, 1), other.result(), "the first order on Tuesday is #1");
        assertEquals(new OrderNumber(TUESDAY, 2), stalled.result(), "the stalled till should retry and take Tuesday's #2");
    }

    private static <T> T callWithin(Call<T> call) throws InterruptedException {
        return TillThread.start(call).result();
    }

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** One call, which may throw. */
    private interface Call<T> {
        T run() throws Exception;
    }

    /** A till on its own daemon thread, making one call. */
    private static final class TillThread<T> {
        private final Thread thread;
        private final AtomicReference<T> result = new AtomicReference<>();
        private final AtomicReference<Throwable> problem = new AtomicReference<>();
        private volatile boolean asking;

        private TillThread(Call<T> call) {
            thread =
                    new Thread(
                            () -> {
                                try {
                                    asking = true;
                                    result.set(call.run());
                                } catch (Throwable t) {
                                    problem.set(t);
                                }
                            },
                            TILL_THREAD);
            thread.setDaemon(true);
        }

        static <T> TillThread<T> start(Call<T> call) {
            TillThread<T> till = new TillThread<>(call);
            till.thread.start();
            return till;
        }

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
    private static final class TestClock extends Clock {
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
