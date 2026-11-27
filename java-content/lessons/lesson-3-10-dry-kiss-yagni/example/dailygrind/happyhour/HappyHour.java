package dailygrind.happyhour;

import java.time.LocalTime;

/** Daily Grind's happy hour: when it runs and what it takes off. The one place that knows. */
public final class HappyHour {
    private static final LocalTime START = LocalTime.of(15, 0);
    private static final LocalTime END = LocalTime.of(17, 0);
    private static final int PERCENT_OFF = 20;

    private HappyHour() {}

    /** Whether happy hour is on: from START, up to but not including END. */
    public static boolean isOn(LocalTime time) {
        return !time.isBefore(START) && time.isBefore(END);
    }

    /** What happy hour takes off a list price, in cents. */
    public static long savingCents(long listPriceCents) {
        return listPriceCents * PERCENT_OFF / 100;
    }

    /** The offer in words, such as "20% off until 17:00". */
    public static String offer() {
        return PERCENT_OFF + "% off until " + END;
    }
}
