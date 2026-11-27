package dailygrind.orders;

import java.util.Objects;

/** A Daily Grind order. Its status only changes in the ways OrderStatus allows. */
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

    /** Moves to the next status, or throws and keeps the current one if the move is not allowed. */
    public void moveTo(OrderStatus next) {
        if (!status.canMoveTo(next)) {
            throw new IllegalStateException(status + " cannot move to " + next);
        }
        status = next;
    }
}
