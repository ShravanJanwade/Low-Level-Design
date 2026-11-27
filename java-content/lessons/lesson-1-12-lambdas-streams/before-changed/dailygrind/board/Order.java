package dailygrind.board;

import java.util.Objects;

/** One order on the barista screen: who ordered which drink, its total, and whether it is paid. */
public record Order(String customer, String drink, long totalCents, boolean paid) {
    public Order {
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(drink, "drink");
        if (totalCents < 0) {
            throw new IllegalArgumentException("totalCents must not be negative");
        }
    }
}
