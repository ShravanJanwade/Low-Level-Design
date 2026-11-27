package dailygrind.orders;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Objects;

/**
 * Hands out pickup numbers, starting again at 1 every morning. Correct, but synchronized: a till
 * that stalls inside next() holds up every other till.
 */
public final class OrderNumbers {
    private final Clock clock;
    private LocalDate day; // guarded by this
    private int last; // guarded by this

    public OrderNumbers(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** The next pickup number for today. */
    public synchronized OrderNumber next() {
        LocalDate today = LocalDate.now(clock);
        if (!today.equals(day)) {
            day = today;
            last = 0;
        }
        last++;
        return new OrderNumber(day, last);
    }
}
