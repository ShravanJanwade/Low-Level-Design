package dailygrind.stamps;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Supplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.platform.engine.TestExecutionResult;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.TestExecutionListener;
import org.junit.platform.launcher.TestIdentifier;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

/** Crash-tests your stress test: a counter that deadlocks, and one that breaks only sometimes. */
@DisplayName("Your stress test catches tricky counters")
class MutantCheckTest {
    private static final long LIMIT_MILLIS = 10_000;

    @Test
    @DisplayName("your tests fail in time, instead of hanging, when the counter deadlocks")
    void failsInsteadOfHanging() throws InterruptedException {
        assertPassesAgainstRealCounter();
        CountDownLatch release = new CountDownLatch(1);
        Counters.checkWith(() -> new StuckCounter(release));
        Watch watch = new Watch();
        boolean failedInTime;
        boolean endedInTime;
        try {
            watch.start(yourTests());
            watch.awaitFirstFailureOrEnd(LIMIT_MILLIS);
            failedInTime = watch.sawFailure();
            endedInTime = watch.ended();
        } finally {
            release.countDown();
            watch.awaitEnd(LIMIT_MILLIS);
            Counters.checkWith(AtomicStampCounter::new);
        }

        assertTrue(
                failedInTime || endedInTime,
                "Your test was still waiting 10 seconds after two tills got stuck. Wait for the"
                        + " tills with a timeout, such as finished.await(2, SECONDS), and fail if"
                        + " they are not done.");
        assertTrue(
                failedInTime,
                "All your tests passed against a counter whose tills get stuck. A test that"
                        + " waits with a timeout should fail when the tills cannot finish.");
    }

    @Test
    @DisplayName("your tests catch a counter that breaks only on some runs")
    void catchesAnOccasionalBug() throws InterruptedException {
        assertPassesAgainstRealCounter();
        AtomicInteger made = new AtomicInteger();
        Supplier<StampCounter> brokenFromTheFifth =
                () ->
                        made.incrementAndGet() >= 5
                                ? new LostStampCounter()
                                : new AtomicStampCounter();
        Counters.checkWith(brokenFromTheFifth);
        Watch watch = new Watch();
        try {
            watch.start(yourTests());
            watch.awaitEnd(LIMIT_MILLIS);
        } finally {
            Counters.checkWith(AtomicStampCounter::new);
        }

        assertTrue(
                watch.sawFailure(),
                "Your tests passed against a counter that works for its first four runs and"
                        + " loses stamps from the fifth on, the way real races show up in only"
                        + " some runs. Repeat your stress test, for example ten times with"
                        + " JUnit's RepeatedTest annotation, getting a fresh counter each time.");
    }

    private static void assertPassesAgainstRealCounter() throws InterruptedException {
        Watch watch = new Watch();
        watch.start(yourTests());
        watch.awaitEnd(LIMIT_MILLIS);
        TestExecutionSummary summary = watch.summary();
        assertTrue(
                watch.ended() && summary.getTestsFoundCount() > 0 && !watch.sawFailure(),
                "First make every one of your tests pass against the real counter");
    }

    /** Loses a stamp the first time two threads add one at the same moment, as count++ can. */
    static final class LostStampCounter implements StampCounter {
        private final AtomicBoolean first = new AtomicBoolean(true);
        private final CountDownLatch partner = new CountDownLatch(1);
        private volatile int count;

        @Override
        public void increment() {
            int seen = count;
            if (first.compareAndSet(true, false)) {
                awaitQuietly(partner, 1);
            } else {
                partner.countDown();
            }
            count = seen + 1;
        }

        @Override
        public int count() {
            return count;
        }
    }

    /** Gets stuck the first time two threads add a stamp at once, until the check lets go. */
    static final class StuckCounter implements StampCounter {
        private final AtomicInteger count = new AtomicInteger();
        private final AtomicBoolean first = new AtomicBoolean(true);
        private final CountDownLatch partner = new CountDownLatch(1);
        private final CountDownLatch release;
        private volatile Thread firstThread;

        StuckCounter(CountDownLatch release) {
            this.release = release;
        }

        @Override
        public void increment() {
            if (first.compareAndSet(true, false)) {
                firstThread = Thread.currentThread();
                if (awaitQuietly(partner, 1)) {
                    awaitQuietly(release, 30);
                }
            } else if (Thread.currentThread() != firstThread && partner.getCount() > 0) {
                partner.countDown();
                awaitQuietly(release, 30);
            }
            count.incrementAndGet();
        }

        @Override
        public int count() {
            return count.get();
        }
    }

    private static boolean awaitQuietly(CountDownLatch latch, long seconds) {
        try {
            return latch.await(seconds, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }

    /** Runs your test class on its own daemon thread and watches for its first failure. */
    private static final class Watch implements TestExecutionListener {
        private final SummaryGeneratingListener summary = new SummaryGeneratingListener();
        private final CountDownLatch firstFailure = new CountDownLatch(1);
        private final CountDownLatch end = new CountDownLatch(1);
        private Thread runner;

        void start(Class<?> tests) {
            LauncherDiscoveryRequest request =
                    LauncherDiscoveryRequestBuilder.request().selectors(selectClass(tests)).build();
            runner =
                    new Thread(
                            () -> {
                                try {
                                    LauncherFactory.create().execute(request, summary, this);
                                } finally {
                                    end.countDown();
                                }
                            },
                            "stress-check");
            runner.setDaemon(true);
            runner.start();
        }

        @Override
        public void executionFinished(TestIdentifier id, TestExecutionResult result) {
            if (id.isTest() && result.getStatus() == TestExecutionResult.Status.FAILED) {
                firstFailure.countDown();
            }
        }

        void awaitFirstFailureOrEnd(long millis) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(millis);
            while (firstFailure.getCount() > 0 && end.getCount() > 0) {
                if (System.nanoTime() > deadline) {
                    return;
                }
                firstFailure.await(20, TimeUnit.MILLISECONDS);
            }
        }

        void awaitEnd(long millis) throws InterruptedException {
            end.await(millis, TimeUnit.MILLISECONDS);
        }

        boolean sawFailure() {
            return firstFailure.getCount() == 0;
        }

        boolean ended() {
            return end.getCount() == 0;
        }

        TestExecutionSummary summary() {
            return summary.getSummary();
        }
    }

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.stamps.StampCounterStressTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named StampCounterStressTest");
        }
    }
}
