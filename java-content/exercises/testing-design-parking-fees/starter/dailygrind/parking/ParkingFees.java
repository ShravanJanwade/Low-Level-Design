package dailygrind.parking;

import java.util.Objects;
import java.util.function.Supplier;

/** Hands tests the calculator to check. Leave this file as it is: the hidden checks use it. */
public final class ParkingFees {
    private static Supplier<ParkingFeeCalculator> source = StandardParkingFees::new;

    private ParkingFees() {}

    /** The calculator your tests should check. */
    public static ParkingFeeCalculator calculator() {
        return source.get();
    }

    /** Lets the hidden checks run your tests against other calculators. */
    static void checkWith(Supplier<ParkingFeeCalculator> replacement) {
        source = Objects.requireNonNull(replacement, "replacement");
    }
}
