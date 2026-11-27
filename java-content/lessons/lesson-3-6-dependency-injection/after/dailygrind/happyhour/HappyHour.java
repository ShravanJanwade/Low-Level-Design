package dailygrind.happyhour;

import java.time.Clock;
import java.time.LocalTime;
import java.util.Objects;

/** Everything is half price from 3 pm to 5 pm, by the clock it is given. */
public final class HappyHour {
    private static final LocalTime STARTS = LocalTime.of(15, 0);
    private static final LocalTime ENDS = LocalTime.of(17, 0);
    private final Clock clock;

    public HappyHour(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public long priceCents(long fullPriceCents) {
        LocalTime now = LocalTime.now(clock);
        boolean on = !now.isBefore(STARTS) && now.isBefore(ENDS);
        return on ? fullPriceCents / 2 : fullPriceCents;
    }
}
