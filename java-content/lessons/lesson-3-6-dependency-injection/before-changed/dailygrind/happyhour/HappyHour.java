package dailygrind.happyhour;

import java.time.LocalTime;
import java.time.ZoneId;

/** Everything is half price from 3 pm to 5 pm. It reads the system clock itself. */
public class HappyHour {
    private static final ZoneId CAFE_ZONE = ZoneId.of("Europe/London");
    private static final LocalTime STARTS = LocalTime.of(15, 0);
    private static final LocalTime ENDS = LocalTime.of(17, 0);

    public long priceCents(long fullPriceCents) {
        LocalTime now = LocalTime.now(CAFE_ZONE);
        boolean on = !now.isBefore(STARTS) && now.isBefore(ENDS);
        return on ? fullPriceCents / 2 : fullPriceCents;
    }
}
