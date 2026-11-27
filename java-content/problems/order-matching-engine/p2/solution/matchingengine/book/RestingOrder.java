package matchingengine.book;

import matchingengine.model.Order;
import matchingengine.model.Side;

/** An order waiting in the book, with the quantity it still has open. */
final class RestingOrder {
    private final Order order;
    private long remaining;

    RestingOrder(Order order, long remaining) {
        this.order = order;
        this.remaining = remaining;
    }

    String id() {
        return order.id();
    }

    Side side() {
        return order.side();
    }

    long price() {
        return order.price();
    }

    long remaining() {
        return remaining;
    }

    /** Takes one fill off the open quantity. */
    void fill(long quantity) {
        remaining -= quantity;
    }
}
