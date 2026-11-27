package dailygrind.orders;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** A customer's order, and the subject its screens listen to: every status change is announced. */
public final class Order {
    private final int number;
    private final String drink;
    private final Set<OrderListener> listeners = new LinkedHashSet<>();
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

    /** Adds a listener; subscribing the same listener again changes nothing. */
    public void subscribe(OrderListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    public void unsubscribe(OrderListener listener) {
        listeners.remove(listener);
    }

    /** Moves the order to the next status, then tells every listener. */
    public void advanceTo(OrderStatus next) {
        Objects.requireNonNull(next, "next");
        if (next.ordinal() != status.ordinal() + 1) {
            throw new IllegalStateException("Order " + number + " cannot go from " + status + " to " + next);
        }
        OrderStatus from = status;
        status = next;
        for (OrderListener listener : List.copyOf(listeners)) {
            listener.statusChanged(this, from, next);
        }
    }
}
