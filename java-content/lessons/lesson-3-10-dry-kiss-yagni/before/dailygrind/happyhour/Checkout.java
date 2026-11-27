package dailygrind.happyhour;

import java.time.LocalTime;

/** Prices a drink, taking 20% off during happy hour. */
public class Checkout {
    public long priceCents(long listPriceCents, LocalTime time) {
        if (!time.isBefore(LocalTime.of(15, 0)) && time.isBefore(LocalTime.of(17, 0))) {
            return listPriceCents - listPriceCents * 20 / 100;
        }
        return listPriceCents;
    }
}
