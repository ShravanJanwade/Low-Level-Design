package dailygrind.parking;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Your tests for the car park's fee rules. Add one test for each rule in the brief. */
@DisplayName("Parking fees")
class ParkingFeeCalculatorTest {
    @Test
    @DisplayName("a 30-minute stay is free")
    void shortStayIsFree() {
        ParkingFeeCalculator calculator = ParkingFees.calculator();

        long fee = calculator.feeCents(Duration.ofMinutes(30));

        assertEquals(0, fee);
    }

    // Add your tests below: one behavior each, named for that behavior,
    // and always get the calculator from ParkingFees.calculator().
}
