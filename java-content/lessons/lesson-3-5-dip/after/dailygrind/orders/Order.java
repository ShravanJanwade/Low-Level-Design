package dailygrind.orders;

import java.util.Objects;

/** One café order: an id such as A-1, a drink and its price in cents. */
public record Order(String id, String drink, long priceCents) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(drink, "drink");
    }
}
