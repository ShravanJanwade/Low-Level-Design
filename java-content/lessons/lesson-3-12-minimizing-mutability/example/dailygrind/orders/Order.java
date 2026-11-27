package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** An order: immutable lines, and a status that changes only through its own methods. */
public final class Order {
    private final List<OrderLine> lines = new ArrayList<>();
    private OrderStatus status = OrderStatus.OPEN;

    public void add(OrderLine line) {
        requireStatus(OrderStatus.OPEN, "change");
        lines.add(Objects.requireNonNull(line, "line"));
    }

    /** Swaps the line for this drink for a new line with the new quantity. */
    public void changeQuantity(String drink, int quantity) {
        requireStatus(OrderStatus.OPEN, "change");
        for (int i = 0; i < lines.size(); i++) {
            if (lines.get(i).drink().equals(drink)) {
                lines.set(i, lines.get(i).withQuantity(quantity));
                return;
            }
        }
        throw new IllegalArgumentException("No " + drink + " on this order");
    }

    public void pay() {
        requireStatus(OrderStatus.OPEN, "pay");
        status = OrderStatus.PAID;
    }

    public void cancel() {
        requireStatus(OrderStatus.OPEN, "cancel");
        status = OrderStatus.CANCELLED;
    }

    /** A read-only copy of the lines. The lines themselves cannot change, so sharing them is safe. */
    public List<OrderLine> lines() {
        return List.copyOf(lines);
    }

    public OrderStatus status() {
        return status;
    }

    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::totalCents).sum();
    }

    private void requireStatus(OrderStatus expected, String action) {
        if (status != expected) {
            throw new IllegalStateException("Cannot " + action + " an order that is " + status);
        }
    }
}
