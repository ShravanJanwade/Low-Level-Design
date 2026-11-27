package dailygrind.orders;

import java.util.Objects;

/** A Daily Grind order. Its status should only change in the ways OrderStatus allows. */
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

    /** Moves to the next status. Right now it accepts any move at all. */
    public void moveTo(OrderStatus next) {
        status = next;
    }
}
