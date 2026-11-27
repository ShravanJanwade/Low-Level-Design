package matchingengine.book;

import java.util.ArrayDeque;
import java.util.Deque;

/** Every order resting at one price on one side, oldest first, with their total open quantity. */
final class PriceLevel {
    private final long price;
    private final Deque<RestingOrder> orders = new ArrayDeque<>();
    private long totalQuantity;

    PriceLevel(long price) {
        this.price = price;
    }

    long price() {
        return price;
    }

    long totalQuantity() {
        return totalQuantity;
    }

    boolean isEmpty() {
        return orders.isEmpty();
    }

    /** Puts an order at the back of the queue, so it trades after every order already here. */
    void add(RestingOrder order) {
        orders.addLast(order);
        totalQuantity += order.remaining();
    }

    /** The order that trades next at this price. */
    RestingOrder oldest() {
        return orders.peekFirst();
    }

    /** Fills the oldest order, and drops it from the queue once nothing of it is left. */
    void fillOldest(long quantity) {
        RestingOrder oldest = orders.peekFirst();
        oldest.fill(quantity);
        totalQuantity -= quantity;
        if (oldest.remaining() == 0) {
            orders.removeFirst();
        }
    }
}
