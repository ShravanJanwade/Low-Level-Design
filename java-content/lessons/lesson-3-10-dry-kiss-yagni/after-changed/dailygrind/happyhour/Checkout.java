package dailygrind.happyhour;

import java.time.LocalTime;

/** Prices a drink. When happy hour is on, and what it takes off, is HappyHour's business. */
public final class Checkout {
    public long priceCents(long listPriceCents, LocalTime time) {
        if (HappyHour.isOn(time)) {
            return listPriceCents - HappyHour.savingCents(listPriceCents);
        }
        return listPriceCents;
    }
}
