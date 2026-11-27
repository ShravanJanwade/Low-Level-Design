package fooddelivery.model;

import java.util.List;
import java.util.Objects;

/** A customer's order from one restaurant, with its lines in menu order. */
public record Order(String id, String customer, String restaurantId, List<OrderLine> lines) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(restaurantId, "restaurantId");
        lines = List.copyOf(lines);
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::totalCents).sum();
    }
}
