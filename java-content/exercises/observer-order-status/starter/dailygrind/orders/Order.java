package dailygrind.orders;

import java.util.Objects;

/** A customer's order. It moves through its statuses one step at a time. */
public final class Order {
    private final int number;
    private final String drink;
    private OrderStatus status = OrderStatus.PLACED;

    public Order(int number, String drink) {
        this.number = number;
        this.drink = Objects.requireNonNull(drink, "drink");
    }

    public int number() {
        return number;
    }

    public String drink() {
        return drink;
    }

    public OrderStatus status() {
        return status;
    }

    public void subscribe(OrderListener listener) {
        throw new UnsupportedOperationException("Remember the listener, so it hears every later status change");
    }

    public void unsubscribe(OrderListener listener) {
        throw new UnsupportedOperationException("Forget the listener, so it hears no more changes");
    }

    /** Moves the order to the next status. Nobody hears about it yet. */
    public void advanceTo(OrderStatus next) {
        Objects.requireNonNull(next, "next");
        if (next.ordinal() != status.ordinal() + 1) {
            throw new IllegalStateException("Order " + number + " cannot go from " + status + " to " + next);
        }
        status = next;
    }
}
