package dailygrind.kitchen;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** An order on its way through the bar. Its lines are immutable; its status changes only here. */
public final class Order {
    private final List<OrderLine> lines = new ArrayList<>();
    private OrderStatus status = OrderStatus.PLACED;

    public OrderStatus status() {
        return status;
    }

    /** Adds a line. Allowed only while the order is PLACED. */
    public void add(OrderLine line) {
        requireStatus(OrderStatus.PLACED, "add a line to");
        lines.add(Objects.requireNonNull(line, "line"));
    }

    /** Swaps the line for this drink for one with the new quantity. Allowed only while PLACED. */
    public void changeQuantity(String drink, int quantity) {
        requireStatus(OrderStatus.PLACED, "change");
        for (int i = 0; i < lines.size(); i++) {
            if (lines.get(i).drink().equals(drink)) {
                lines.set(i, lines.get(i).withQuantity(quantity));
                return;
            }
        }
        throw new IllegalArgumentException("No " + drink + " on this order");
    }

    /** A read-only copy of the lines. */
    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }

    /** PLACED to BREWING. */
    public void startBrewing() {
        move(OrderStatus.PLACED, OrderStatus.BREWING);
    }

    /** BREWING to READY. */
    public void markReady() {
        move(OrderStatus.BREWING, OrderStatus.READY);
    }

    /** READY to COLLECTED. */
    public void collect() {
        move(OrderStatus.READY, OrderStatus.COLLECTED);
    }

    /** PLACED to CANCELLED. */
    public void cancel() {
        move(OrderStatus.PLACED, OrderStatus.CANCELLED);
    }

    private void move(OrderStatus from, OrderStatus to) {
        if (status != from) {
            throw new IllegalStateException("Cannot go from " + status + " to " + to);
        }
        status = to;
    }

    private void requireStatus(OrderStatus expected, String action) {
        if (status != expected) {
            throw new IllegalStateException("Cannot " + action + " an order that is " + status);
        }
    }
}
