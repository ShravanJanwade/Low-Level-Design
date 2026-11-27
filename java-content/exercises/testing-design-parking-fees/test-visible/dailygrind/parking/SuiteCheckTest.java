package dailygrind.parking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

/** Runs your ParkingFeeCalculatorTest with JUnit, against the real calculator. */
@DisplayName("Checking your tests")
class SuiteCheckTest {
    private static final int MIN_TESTS = 4;

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.parking.ParkingFeeCalculatorTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named ParkingFeeCalculatorTest");
        }
    }

    private static TestExecutionSummary runYourTests() {
        Class<?> tests = yourTests();
        LauncherDiscoveryRequest request =
                LauncherDiscoveryRequestBuilder.request().selectors(selectClass(tests)).build();
        SummaryGeneratingListener listener = new SummaryGeneratingListener();
        LauncherFactory.create().execute(request, listener);
        return listener.getSummary();
    }

    private static String failures(TestExecutionSummary summary) {
        return summary.getFailures().stream()
                .map(f -> f.getTestIdentifier().getDisplayName() + ": " + f.getException())
                .collect(Collectors.joining("; "));
    }

    @Test
    @DisplayName("your test class has at least four tests")
    void enoughTests() {
        long found = runYourTests().getTestsFoundCount();
        assertTrue(
                found >= MIN_TESTS,
                "Found " + found + " tests. Write at least " + MIN_TESTS + ", one for each rule");
    }

    @Test
    @DisplayName("every one of your tests passes against the real calculator")
    void allPassAgainstTheRealCalculator() {
        TestExecutionSummary summary = runYourTests();
        assertTrue(summary.getTestsFoundCount() > 0, "Write tests in ParkingFeeCalculatorTest");
        assertEquals(
                0,
                summary.getTotalFailureCount(),
                "These expect the wrong values from the real calculator: " + failures(summary));
    }
}
