package dailygrind.parking;

import java.time.Duration;
import java.util.Objects;

/** The car park's rules: the first hour free, then 200 cents per started hour, 1,000 at most. */
public final class StandardParkingFees implements ParkingFeeCalculator {
    private static final long FREE_MINUTES = 60;
    private static final long MINUTES_PER_HOUR = 60;
    private static final long CENTS_PER_HOUR = 200;
    private static final long MAX_CENTS = 1_000;

    @Override
    public long feeCents(Duration stay) {
        Objects.requireNonNull(stay, "stay");
        if (stay.isNegative()) {
            throw new IllegalArgumentException("A stay cannot be negative: " + stay);
        }
        long minutes = stay.toMinutes();
        if (minutes <= FREE_MINUTES) {
            return 0;
        }
        long startedHours = (minutes - FREE_MINUTES + MINUTES_PER_HOUR - 1) / MINUTES_PER_HOUR;
        return Math.min(startedHours * CENTS_PER_HOUR, MAX_CENTS);
    }
}
