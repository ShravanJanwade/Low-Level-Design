package dailygrind.happyhour;

import java.time.Clock;
import java.time.LocalTime;
import java.util.Objects;
import java.util.Set;

/** Breakfast items are sold until 11 am, everything else all day, by the clock it is given. */
public final class BreakfastMenu {
    private static final LocalTime BREAKFAST_ENDS = LocalTime.of(11, 0);
    private static final Set<String> BREAKFAST_ITEMS = Set.of("bacon roll", "porridge");
    private final Clock clock;

    public BreakfastMenu(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public boolean isAvailable(String item) {
        if (!BREAKFAST_ITEMS.contains(item)) {
            return true;
        }
        return LocalTime.now(clock).isBefore(BREAKFAST_ENDS);
    }
}
