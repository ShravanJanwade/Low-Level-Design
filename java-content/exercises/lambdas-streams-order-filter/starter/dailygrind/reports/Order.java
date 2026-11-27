package dailygrind.reports;

import java.util.Objects;

/** One order from today: who ordered which drink, its total in cents, and whether it is paid. */
public record Order(String customer, String drink, long totalCents, boolean paid) {
    public Order {
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(drink, "drink");
        if (totalCents < 0) {
            throw new IllegalArgumentException("totalCents must not be negative");
        }
    }
}
