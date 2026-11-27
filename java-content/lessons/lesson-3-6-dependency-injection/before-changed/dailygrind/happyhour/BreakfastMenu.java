package dailygrind.happyhour;

import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Set;

/** Breakfast items are sold until 11 am, everything else all day. It reads the system clock itself. */
public class BreakfastMenu {
    private static final ZoneId CAFE_ZONE = ZoneId.of("Europe/London");
    private static final LocalTime BREAKFAST_ENDS = LocalTime.of(11, 0);
    private static final Set<String> BREAKFAST_ITEMS = Set.of("bacon roll", "porridge");

    public boolean isAvailable(String item) {
        if (!BREAKFAST_ITEMS.contains(item)) {
            return true;
        }
        return LocalTime.now(CAFE_ZONE).isBefore(BREAKFAST_ENDS);
    }
}
