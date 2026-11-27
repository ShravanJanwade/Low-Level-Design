package hotelbooking.model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Objects;

/**
 * The nights of one stay: from the check-in date up to, but not including, the check-out date.
 * A stay from the 24th to the 27th covers the nights of the 24th, 25th and 26th.
 */
public record Stay(LocalDate checkIn, LocalDate checkOut) {
    public Stay {
        Objects.requireNonNull(checkIn, "checkIn");
        Objects.requireNonNull(checkOut, "checkOut");
        if (!checkOut.isAfter(checkIn)) {
            throw new IllegalArgumentException("Check-out " + checkOut + " must come after check-in " + checkIn);
        }
    }

    /** A stay written as two ISO dates, such as Stay.of("2026-12-24", "2026-12-27"). */
    public static Stay of(String checkIn, String checkOut) {
        return new Stay(LocalDate.parse(checkIn), LocalDate.parse(checkOut));
    }

    /** Each night of the stay, by the date it starts on. */
    public List<LocalDate> nights() {
        return checkIn.datesUntil(checkOut).toList();
    }

    public int nightCount() {
        return (int) ChronoUnit.DAYS.between(checkIn, checkOut);
    }

    @Override
    public String toString() {
        return checkIn + " to " + checkOut;
    }
}
