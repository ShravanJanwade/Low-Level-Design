package dailygrind.orders;

import java.time.LocalDate;
import java.util.Objects;

/** A pickup number, such as #7, and the day it belongs to. */
public record OrderNumber(LocalDate day, int number) {
    public OrderNumber {
        Objects.requireNonNull(day, "day");
        if (number < 1) {
            throw new IllegalArgumentException("Pickup numbers start at 1: " + number);
        }
    }

    @Override
    public String toString() {
        return "#" + number + " on " + day;
    }
}
