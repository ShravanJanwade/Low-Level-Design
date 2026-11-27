package fooddelivery.model;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * A customer's order from one restaurant: its lines in menu order, its status, and the delivery
 * partner carrying it. partnerId is null until a partner is assigned; read it through partner().
 * Leave this file as it is.
 */
public record Order(
        String id, String customer, String restaurantId, List<OrderLine> lines, OrderStatus status, String partnerId) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(restaurantId, "restaurantId");
        Objects.requireNonNull(status, "status");
        lines = List.copyOf(lines);
    }

    /** A new order, which starts out PLACED and has no partner yet. */
    public Order(String id, String customer, String restaurantId, List<OrderLine> lines) {
        this(id, customer, restaurantId, lines, OrderStatus.PLACED, null);
    }

    /** The same order with a new status; the partner stays. */
    public Order withStatus(OrderStatus newStatus) {
        return new Order(id, customer, restaurantId, lines, newStatus, partnerId);
    }

    /** The same order, now carried by this partner. */
    public Order withPartner(String newPartnerId) {
        return new Order(id, customer, restaurantId, lines, status, Objects.requireNonNull(newPartnerId, "newPartnerId"));
    }

    /** The id of the partner carrying the order, once one is assigned. */
    public Optional<String> partner() {
        return Optional.ofNullable(partnerId);
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::totalCents).sum();
    }
}
