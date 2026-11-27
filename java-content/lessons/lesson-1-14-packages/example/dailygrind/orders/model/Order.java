package dailygrind.orders.model;

import java.util.Objects;

/** One placed order: its number, the drink, and what the customer pays. */
public record Order(String id, String drink, long totalCents) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(drink, "drink");
        if (totalCents < 0) {
            throw new IllegalArgumentException("totalCents must not be negative");
        }
    }
}
