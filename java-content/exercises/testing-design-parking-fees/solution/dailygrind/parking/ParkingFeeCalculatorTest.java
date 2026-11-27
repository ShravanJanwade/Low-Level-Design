package dailygrind.parking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Tests for the car park's fee rules: one rule or boundary per test. */
@DisplayName("Parking fees")
class ParkingFeeCalculatorTest {
    private final ParkingFeeCalculator calculator = ParkingFees.calculator();

    private long feeFor(int minutes) {
        return calculator.feeCents(Duration.ofMinutes(minutes));
    }

    @Test
    @DisplayName("a 30-minute stay is free")
    void shortStayIsFree() {
        long fee = feeFor(30);

        assertEquals(0, fee);
    }

    @Test
    @DisplayName("a stay of exactly one hour is still free")
    void oneHourIsFree() {
        assertEquals(0, feeFor(60));
    }

    @Test
    @DisplayName("one minute past the free hour costs 200 cents")
    void firstStartedHour() {
        assertEquals(200, feeFor(61));
    }

    @Test
    @DisplayName("exactly two hours costs 200 cents, not 400")
    void exactHour() {
        assertEquals(200, feeFor(120));
    }

    @Test
    @DisplayName("each started hour after that costs another 200 cents")
    void nextStartedHour() {
        assertEquals(400, feeFor(121));
    }

    @Test
    @DisplayName("a long stay costs 1,000 cents at most")
    void dailyCap() {
        assertEquals(1_000, feeFor(8 * 60));
    }

    @Test
    @DisplayName("a negative stay is rejected")
    void negativeStay() {
        Duration backwards = Duration.ofMinutes(-5);

        assertThrows(IllegalArgumentException.class, () -> calculator.feeCents(backwards));
    }
}
