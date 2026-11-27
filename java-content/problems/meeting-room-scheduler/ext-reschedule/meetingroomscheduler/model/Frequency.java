package meetingroomscheduler.model;

import java.time.temporal.ChronoUnit;

/** How often a recurring meeting repeats. */
public enum Frequency {
    DAILY(ChronoUnit.DAYS),
    WEEKLY(ChronoUnit.WEEKS);

    private final ChronoUnit step;

    Frequency(ChronoUnit step) {
        this.step = step;
    }

    /** The time from one occurrence to the next: a day or a week. */
    public ChronoUnit step() {
        return step;
    }
}
