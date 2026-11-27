package dailygrind.orders;

import java.util.List;
import java.util.Objects;

/** Takes orders and pins them on the ticket rail it shares with the barista. */
public final class Till {
    private final List<Order> rail; // shared with Barista; guarded by the rail's own lock
    private int nextNumber = 1;

    public Till(List<Order> rail) {
        this.rail = Objects.requireNonNull(rail, "rail");
    }

    /** Pins a new order on the rail and wakes the barista if it is waiting. */
    public Order placeOrder(String drink) {
        Order order = new Order(nextNumber++, drink);
        synchronized (rail) {
            rail.add(order);
            rail.notifyAll();
        }
        return order;
    }
}
