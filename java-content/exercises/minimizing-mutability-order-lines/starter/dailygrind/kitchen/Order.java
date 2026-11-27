package dailygrind.kitchen;

import java.util.ArrayList;
import java.util.List;

/** An order on its way through the bar. Today anyone can change its lines and its status. */
public class Order {
    private final List<OrderLine> lines = new ArrayList<>();
    private OrderStatus status = OrderStatus.PLACED;

    public List<OrderLine> getLines() {
        return lines;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public OrderStatus status() {
        return status;
    }

    /** Adds a line. Allowed only while the order is PLACED. */
    public void add(OrderLine line) {
        throw new UnsupportedOperationException("Add the line, but only while the order is PLACED");
    }

    /** Swaps the line for this drink for one with the new quantity. Allowed only while PLACED. */
    public void changeQuantity(String drink, int quantity) {
        throw new UnsupportedOperationException("Replace the line with line.withQuantity(quantity)");
    }

    /** A read-only copy of the lines. */
    public List<OrderLine> lines() {
        throw new UnsupportedOperationException("Return a copy of the lines that callers cannot change");
    }

    /** PLACED to BREWING. */
    public void startBrewing() {
        throw new UnsupportedOperationException("Move from PLACED to BREWING, or refuse");
    }

    /** BREWING to READY. */
    public void markReady() {
        throw new UnsupportedOperationException("Move from BREWING to READY, or refuse");
    }

    /** READY to COLLECTED. */
    public void collect() {
        throw new UnsupportedOperationException("Move from READY to COLLECTED, or refuse");
    }

    /** PLACED to CANCELLED. */
    public void cancel() {
        throw new UnsupportedOperationException("Move from PLACED to CANCELLED, or refuse");
    }
}
