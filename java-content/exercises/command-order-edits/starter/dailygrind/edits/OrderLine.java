package dailygrind.edits;

import java.util.Objects;

/** One drink on an order, in one size. */
public record OrderLine(String drink, Size size) {
    public OrderLine {
        Objects.requireNonNull(drink, "drink");
        Objects.requireNonNull(size, "size");
    }

    @Override
    public String toString() {
        return size + " " + drink;
    }
}
