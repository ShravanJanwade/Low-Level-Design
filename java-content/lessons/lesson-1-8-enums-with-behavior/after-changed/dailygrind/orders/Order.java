package dailygrind.orders;

/** An order that asks its status which moves are allowed. */
public class Order {
    private OrderStatus status = OrderStatus.PLACED;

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
