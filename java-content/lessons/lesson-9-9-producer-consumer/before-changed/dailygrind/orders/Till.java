package dailygrind.orders;

import java.util.List;
import java.util.Objects;

/** Takes orders and pins them on the ticket rail it shares with the barista. */
public final class Till {
    private static final int MAX_TICKETS = 5;

    private final List<Order> rail; // shared with Barista; guarded by the rail's own lock
    private int nextNumber = 1;

    public Till(List<Order> rail) {
        this.rail = Objects.requireNonNull(rail, "rail");
    }

    /** Pins a new order on the rail, waiting while it is full, and wakes the barista. */
    public Order placeOrder(String drink) throws InterruptedException {
        Order order = new Order(nextNumber++, drink);
        synchronized (rail) {
            while (rail.size() >= MAX_TICKETS) {
                rail.wait();
            }
            rail.add(order);
            rail.notifyAll();
        }
        return order;
    }
}
