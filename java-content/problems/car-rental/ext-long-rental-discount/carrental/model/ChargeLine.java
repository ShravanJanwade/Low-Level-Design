package carrental.model;

import java.util.Objects;

/** One line of a receipt: what it is for and what it costs. */
public record ChargeLine(String item, long cents) {
    public ChargeLine {
        Objects.requireNonNull(item, "item");
        if (cents < 0) {
            throw new IllegalArgumentException("A charge cannot be negative, got " + cents);
        }
    }
}
