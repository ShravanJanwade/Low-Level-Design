package dailygrind.stamps;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

/** Runs your StampCounterStressTest with JUnit, against the real counter and a broken one. */
@DisplayName("Checking your stress test")
class StressCheckTest {
    private static final long LIMIT_MILLIS = 10_000;

    @Test
    @DisplayName("your tests pass against the real counter, three times in a row")
    void passesAgainstRealCounter() throws InterruptedException {
        for (int run = 1; run <= 3; run++) {
            Outcome outcome = runYourTestsAgainst(AtomicStampCounter::new);
            assertTrue(outcome.finished(), "Your tests did not finish within 10 seconds");
            assertTrue(outcome.found() > 0, "Write your tests in StampCounterStressTest");
            assertEquals(
                    0,
                    outcome.failed(),
                    "Run " + run + " failed against the real counter: " + outcome.failures());
        }
    }

    @Test
    @DisplayName("your tests catch a counter that loses stamps when two tills add them at once")
    void catchesLostStamps() throws InterruptedException {
        Outcome real = runYourTestsAgainst(AtomicStampCounter::new);
        assertTrue(
                real.finished() && real.found() > 0 && real.failed() == 0,
                "First make every one of your tests pass against the real counter");

        Outcome broken = runYourTestsAgainst(LostStampCounter::new);

        assertTrue(broken.finished(), "Your tests did not finish within 10 seconds");
        assertTrue(
                broken.failed() > 0,
                "All your tests passed against a counter that loses a stamp whenever two tills"
                        + " add one at the same moment. Start several tills together and check"
                        + " the exact total.");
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
                awaitQuietly(partner); // hold the gap open until a second thread has read too
            } else {
                partner.countDown();
            }
            count = seen + 1;
        }

        @Override
        public int count() {
            return count;
        }

        private static void awaitQuietly(CountDownLatch latch) {
            try {
                latch.await(1, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
    }

    /** What happened when your test class ran against one kind of counter. */
    record Outcome(boolean finished, long found, long failed, String failures) {}

    static Outcome runYourTestsAgainst(Supplier<StampCounter> counters)
            throws InterruptedException {
        Class<?> tests = yourTests();
        Counters.checkWith(counters);
        try {
            SummaryGeneratingListener listener = new SummaryGeneratingListener();
            Thread runner = new Thread(() -> run(tests, listener), "stress-check");
            runner.setDaemon(true);
            runner.start();
            runner.join(LIMIT_MILLIS);
            if (runner.isAlive()) {
                return new Outcome(false, 0, 0, "");
            }
            TestExecutionSummary summary = listener.getSummary();
            return new Outcome(
                    true,
                    summary.getTestsFoundCount(),
                    summary.getTotalFailureCount(),
                    failures(summary));
        } finally {
            Counters.checkWith(AtomicStampCounter::new);
        }
    }

    private static void run(Class<?> tests, SummaryGeneratingListener listener) {
        LauncherDiscoveryRequest request =
                LauncherDiscoveryRequestBuilder.request().selectors(selectClass(tests)).build();
        LauncherFactory.create().execute(request, listener);
    }

    private static String failures(TestExecutionSummary summary) {
        return summary.getFailures().stream()
                .map(f -> f.getTestIdentifier().getDisplayName() + ": " + f.getException())
                .collect(Collectors.joining("; "));
    }

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.stamps.StampCounterStressTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named StampCounterStressTest");
        }
    }
}
