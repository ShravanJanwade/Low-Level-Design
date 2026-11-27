package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Makes drinks from the ticket rail it shares with the till, waiting while the rail is empty. */
public final class Barista {
    private final List<Order> rail; // shared with Till; guarded by the rail's own lock
    private final List<Order> made = new ArrayList<>();

    public Barista(List<Order> rail) {
        this.rail = Objects.requireNonNull(rail, "rail");
    }

    /** Takes the oldest order off the rail, waiting until there is one, and makes it. */
    public Order makeNext() throws InterruptedException {
        Order order;
        synchronized (rail) {
            while (rail.isEmpty()) {
                rail.wait();
            }
            order = rail.remove(0);
            rail.notifyAll(); // a till may be waiting for a free space
        }
        made.add(order);
        return order;
    }

    /** The orders made so far, oldest first. */
    public List<Order> made() {
        return List.copyOf(made);
    }
}
