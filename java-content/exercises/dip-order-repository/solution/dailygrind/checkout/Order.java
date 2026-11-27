package dailygrind.checkout;

import java.util.Objects;

/** One order: who ordered, which drink, and what they paid in cents. */
public record Order(String customer, String drink, long priceCents) {
    public Order {
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(drink, "drink");
    }
}
