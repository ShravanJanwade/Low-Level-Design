package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

/** Runs your CupCounterTest with JUnit against counters that the checks choose. */
@DisplayName("Checking your tests")
class YourTestsCheckTest {
    private static final long RUN_SECONDS = 5;

    /** A run of your tests that never finished; later checks fail fast instead of starting another. */
    private static Thread stuckRunner;

    @Test
    @DisplayName("your tests pass against a counter that never loses a sale")
    void passAgainstASafeCounter() throws InterruptedException {
        TestExecutionSummary summary = runYourTestsWith(SafeCounter::new);

        assertTrue(summary.getTestsFoundCount() > 0, "Write your tests in CupCounterTest");
        assertEquals(
                0,
                summary.getTotalFailureCount(),
                "These fail against a counter that is correct: " + failures(summary));
    }

    @Test
    @DisplayName("your tests catch a counter that loses sales when tills record at once")
    void catchALosingCounter() throws InterruptedException {
        TestExecutionSummary summary = runYourTestsWith(LosingCounter::new);

        assertTrue(
                summary.getTotalFailureCount() > 0,
                "All your tests passed against a counter that loses sales once a second till"
                        + " records. Add a test that starts several threads together, has each"
                        + " record many sales on one counter, and then checks the total.");
    }

    @Test
    @DisplayName("your tests pass against your TillCounter")
    void passAgainstYourCounter() throws InterruptedException {
        TestExecutionSummary summary = runYourTestsWith(TillCounter::new);

        assertEquals(
                0,
                summary.getTotalFailureCount(),
                "Your tests caught TillCounter losing sales; now fix record(): "
                        + failures(summary));
    }

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.sales.CupCounterTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named CupCounterTest");
        }
    }

    /** Runs CupCounterTest on its own thread, so a test that never finishes fails here instead. */
    private static TestExecutionSummary runYourTestsWith(Supplier<CupCounter> counters)
            throws InterruptedException {
        Class<?> tests = yourTests();
        if (stuckRunner != null && stuckRunner.isAlive()) {
            fail("An earlier run of your tests never finished."
                    + " Does every thread you start get past the latch and finish?");
        }
        AtomicReference<TestExecutionSummary> result = new AtomicReference<>();
        Counters.checkWith(counters);
        try {
            Thread runner =
                    new Thread(
                            () -> {
                                LauncherDiscoveryRequest request =
                                        LauncherDiscoveryRequestBuilder.request()
                                                .selectors(selectClass(tests))
                                                .build();
                                SummaryGeneratingListener listener = new SummaryGeneratingListener();
                                LauncherFactory.create().execute(request, listener);
                                result.set(listener.getSummary());
                            });
            runner.setDaemon(true);
            runner.start();
            runner.join(TimeUnit.SECONDS.toMillis(RUN_SECONDS));
            if (result.get() == null) {
                stuckRunner = runner;
                fail("Your tests did not finish within " + RUN_SECONDS + " seconds."
                        + " Does every thread you start get past the latch and finish?");
            }
            return result.get();
        } finally {
            Counters.checkWith(TillCounter::new);
        }
    }

    private static String failures(TestExecutionSummary summary) {
        return summary.getFailures().stream()
                .map(f -> f.getTestIdentifier().getDisplayName() + ": " + f.getException())
                .collect(Collectors.joining("; "));
    }

    /** A counter that is always right. */
    private static final class SafeCounter implements CupCounter {
        private final AtomicInteger cups = new AtomicInteger();

        @Override
        public void record() {
            cups.incrementAndGet();
        }

        @Override
        public int total() {
            return cups.get();
        }
    }

    /** Behaves like cups++ at its worst: once a second till records, every other sale is lost. */
    private static final class LosingCounter implements CupCounter {
        private final AtomicInteger cups = new AtomicInteger();
        private final AtomicInteger sharedSales = new AtomicInteger();
        private final Set<Thread> tills = ConcurrentHashMap.newKeySet();

        @Override
        public void record() {
            tills.add(Thread.currentThread());
            boolean lost = tills.size() > 1 && sharedSales.incrementAndGet() % 2 == 0;
            if (!lost) {
                cups.incrementAndGet();
            }
        }

        @Override
        public int total() {
            return cups.get();
        }
    }
}
