package dailygrind.orders;

import java.util.Objects;

/** One online order: its number and the drink to make. */
public record Order(int number, String drink) {
    public Order {
        Objects.requireNonNull(drink, "drink");
        if (number < 1) {
            throw new IllegalArgumentException("Order numbers start at 1, not " + number);
        }
    }
}
