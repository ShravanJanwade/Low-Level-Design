package carrental.model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Objects;

/**
 * The days of one rental: from the pick-up date up to the return date, when the car is due back.
 * A rental from the 2nd to the 5th is three days, and the car is free again from the 5th.
 */
public record RentalPeriod(LocalDate start, LocalDate end) {
    public RentalPeriod {
        Objects.requireNonNull(start, "start");
        Objects.requireNonNull(end, "end");
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("The return date " + end + " must come after the pick-up date " + start);
        }
    }

    /** A period written as two ISO dates, such as RentalPeriod.of("2026-03-02", "2026-03-05"). */
    public static RentalPeriod of(String start, String end) {
        return new RentalPeriod(LocalDate.parse(start), LocalDate.parse(end));
    }

    public int days() {
        return (int) ChronoUnit.DAYS.between(start, end);
    }

    /** True when the two periods share at least one day; a period ending on the 5th and one starting then do not. */
    public boolean overlaps(RentalPeriod other) {
        return start.isBefore(other.end) && other.start.isBefore(end);
    }

    @Override
    public String toString() {
        return start + " to " + end;
    }
}
