package dailygrind.parking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.time.Duration;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.platform.launcher.LauncherDiscoveryRequest;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

/** Crash-tests your tests: each broken calculator must make at least one of them fail. */
@DisplayName("Your tests catch broken calculators")
class MutationCheckTest {
    /** The car park's rules, with switches that break one rule at a time. */
    private record Rules(
            boolean freeHour,
            boolean roundUp,
            boolean exactHourTwice,
            boolean cap,
            boolean rejectNegative)
            implements ParkingFeeCalculator {
        @Override
        public long feeCents(Duration stay) {
            if (rejectNegative && stay.isNegative()) {
                throw new IllegalArgumentException("A stay cannot be negative: " + stay);
            }
            long minutes = stay.toMinutes();
            long free = freeHour ? 60 : 0;
            if (minutes <= free) {
                return 0;
            }
            long over = minutes - free;
            long hours;
            if (exactHourTwice) {
                hours = over / 60 + 1;
            } else if (roundUp) {
                hours = (over + 59) / 60;
            } else {
                hours = over / 60;
            }
            long fee = hours * 200;
            return cap ? Math.min(fee, 1_000) : fee;
        }
    }

    private static final Rules CORRECT = new Rules(true, true, false, true, true);

    private static Class<?> yourTests() {
        try {
            return Class.forName("dailygrind.parking.ParkingFeeCalculatorTest");
        } catch (ClassNotFoundException e) {
            return fail("Keep your tests in a class named ParkingFeeCalculatorTest");
        }
    }

    private static TestExecutionSummary runYourTestsAgainst(ParkingFeeCalculator calculator) {
        Class<?> tests = yourTests();
        ParkingFees.checkWith(() -> calculator);
        try {
            LauncherDiscoveryRequest request =
                    LauncherDiscoveryRequestBuilder.request().selectors(selectClass(tests)).build();
            SummaryGeneratingListener listener = new SummaryGeneratingListener();
            LauncherFactory.create().execute(request, listener);
            return listener.getSummary();
        } finally {
            ParkingFees.checkWith(StandardParkingFees::new);
        }
    }

    private static void assertCaught(Rules broken, String bug) {
        TestExecutionSummary real = runYourTestsAgainst(CORRECT);
        assertTrue(real.getTestsFoundCount() > 0, "Write your tests in ParkingFeeCalculatorTest");
        assertEquals(
                0,
                real.getTotalFailureCount(),
                "First make every one of your tests pass against the real calculator");
        long failed = runYourTestsAgainst(broken).getTotalFailureCount();
        assertTrue(
                failed > 0,
                "All your tests passed against a calculator that " + bug + ". Add a test for it.");
    }

    @Test
    @DisplayName("your tests catch a calculator that charges for the first hour")
    void noFreeHour() {
        assertCaught(new Rules(false, true, false, true, true), "charges for the first hour");
    }

    @Test
    @DisplayName("your tests catch a calculator that ignores a part-hour")
    void roundsDown() {
        assertCaught(
                new Rules(true, false, false, true, true),
                "charges nothing for a part-hour, such as 61 minutes");
    }

    @Test
    @DisplayName("your tests catch a calculator that counts an exact hour twice")
    void exactHourTwice() {
        assertCaught(
                new Rules(true, true, true, true, true), "charges 400 cents for exactly two hours");
    }

    @Test
    @DisplayName("your tests catch a calculator with no 1,000-cent cap")
    void noCap() {
        assertCaught(
                new Rules(true, true, false, false, true),
                "charges more than 1,000 cents for a long stay");
    }

    @Test
    @DisplayName("your tests catch a calculator that accepts a negative stay")
    void acceptsNegative() {
        assertCaught(
                new Rules(true, true, false, true, false),
                "returns 0 for a negative stay instead of throwing");
    }
}
