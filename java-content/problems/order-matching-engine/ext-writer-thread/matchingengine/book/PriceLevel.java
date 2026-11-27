package matchingengine.book;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Every order resting at one price on one side, oldest first, with their total open quantity. A
 * LinkedHashMap keeps arrival order like a queue and also removes any order by id in O(1).
 */
final class PriceLevel {
    private final long price;
    private final Map<String, RestingOrder> orders = new LinkedHashMap<>();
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
        orders.put(order.id(), order);
        totalQuantity += order.remaining();
    }

    /** The order that trades next at this price. */
    RestingOrder oldest() {
        return orders.values().iterator().next();
    }

    /** Fills the oldest order, and drops it from the queue once nothing of it is left. */
    void fillOldest(long quantity) {
        RestingOrder oldest = oldest();
        oldest.fill(quantity);
        totalQuantity -= quantity;
        if (oldest.remaining() == 0) {
            orders.remove(oldest.id());
        }
    }

    /** Takes an order out of the queue wherever it stands; the orders behind it keep their order. */
    void remove(RestingOrder order) {
        orders.remove(order.id());
        totalQuantity -= order.remaining();
    }
}
