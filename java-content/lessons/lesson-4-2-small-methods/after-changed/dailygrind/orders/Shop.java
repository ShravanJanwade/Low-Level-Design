package dailygrind.orders;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** The counter: whether it is open, which drinks are sold out, and the queue of orders to make. */
public class Shop {
    private final List<Order> queue = new ArrayList<>();
    private final Set<String> soldOut = new HashSet<>();
    private boolean open;

    public Shop(boolean open) {
        this.open = open;
    }

    public boolean isOpen() {
        return open;
    }

    public void close() {
        open = false;
    }

    public void markSoldOut(String drink) {
        soldOut.add(drink);
    }

    public boolean isSoldOut(String drink) {
        return soldOut.contains(drink);
    }

    /** Adds the order to the queue and returns its ticket number. */
    public int queue(Order order) {
        queue.add(order);
        return queue.size();
    }
}
