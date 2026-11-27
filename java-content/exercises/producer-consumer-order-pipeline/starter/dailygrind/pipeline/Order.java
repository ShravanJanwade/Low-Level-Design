package dailygrind.pipeline;

import java.util.Objects;

/** One app order waiting to be made. */
public record Order(int number, String drink) {
    public Order {
        Objects.requireNonNull(drink, "drink");
    }

    @Override
    public String toString() {
        return "#" + number + " " + drink;
    }
}
