package fooddelivery.model;

import java.util.List;
import java.util.Objects;

/** A customer's order from one restaurant, with its lines in menu order and its status. Leave this file as it is. */
public record Order(String id, String customer, String restaurantId, List<OrderLine> lines, OrderStatus status) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(restaurantId, "restaurantId");
        Objects.requireNonNull(status, "status");
        lines = List.copyOf(lines);
    }

    /** A new order, which starts out PLACED. */
    public Order(String id, String customer, String restaurantId, List<OrderLine> lines) {
        this(id, customer, restaurantId, lines, OrderStatus.PLACED);
    }

    /** The same order with a new status. */
    public Order withStatus(OrderStatus newStatus) {
        return new Order(id, customer, restaurantId, lines, newStatus);
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::totalCents).sum();
    }
}
