package dailygrind.reports;

import java.util.Objects;

/** One line of a report: an item and how many, such as cups sold or units left. */
public record Tally(String item, long count) {
    public Tally {
        Objects.requireNonNull(item, "item");
        if (count < 0) {
            throw new IllegalArgumentException("count must not be negative");
        }
    }
}
