package dailygrind.library;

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

/** Runs your LibraryTest with JUnit, against the real library. */
@DisplayName("Checking your tests")
class SuiteCheckTest {
    private static final int MIN_TESTS = 6;

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.library.LibraryTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named LibraryTest");
        }
    }

    private static TestExecutionSummary runYourTests() {
        LauncherDiscoveryRequest request =
                LauncherDiscoveryRequestBuilder.request().selectors(selectClass(yourTests())).build();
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
    @DisplayName("your LibraryTest has at least six tests")
    void enoughTests() {
        long found = runYourTests().getTestsFoundCount();

        assertTrue(
                found >= MIN_TESTS,
                "Found " + found + " tests. Write at least " + MIN_TESTS + ", one for each rule");
    }

    @Test
    @DisplayName("every one of your tests passes against the real library")
    void allPassAgainstTheRealLibrary() {
        TestExecutionSummary summary = runYourTests();

        assertTrue(summary.getTestsFoundCount() > 0, "Write your tests in LibraryTest");
        assertEquals(
                0,
                summary.getTotalFailureCount(),
                "These expect the wrong thing from the real library: " + failures(summary));
    }
}
