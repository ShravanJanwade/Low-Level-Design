package dailygrind.orders;

import java.util.Objects;

/** A Daily Grind order. It asks its status which moves are allowed instead of deciding itself. */
public final class Order {
    private final String id;
    private OrderStatus status = OrderStatus.PLACED;

    public Order(String id) {
        this.id = Objects.requireNonNull(id, "id");
    }

    public String id() {
        return id;
    }

    public OrderStatus status() {
        return status;
    }

    public void moveTo(OrderStatus next) {
        if (!status.canMoveTo(next)) {
            throw new IllegalStateException(status + " cannot move to " + next);
        }
        status = next;
    }
}
