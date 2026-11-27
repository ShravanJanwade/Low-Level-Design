package dailygrind.orders;

import java.util.List;
import java.util.Objects;

/** A customer's order from the app: the drinks, what they cost, and how much was paid. */
public record Order(String customer, List<String> drinks, long totalCents, long paidCents) {
    public Order {
        Objects.requireNonNull(customer, "customer");
        drinks = List.copyOf(drinks);
    }

    public boolean isPaidInFull() {
        return paidCents >= totalCents;
    }
}
