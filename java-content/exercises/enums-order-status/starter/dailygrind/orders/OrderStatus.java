package dailygrind.orders;

import java.util.Set;

/** Every status a Daily Grind order can have. Each one should know which statuses may follow it. */
public enum OrderStatus {
    PLACED("Order received"),
    PAID("In the queue"),
    BREWING("Being made"),
    READY("Ready to collect"),
    COLLECTED("Collected"),
    CANCELLED("Cancelled"),
    REFUNDED("Refunded");

    private final String label;

    OrderStatus(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public Set<OrderStatus> allowedNext() {
        throw new UnsupportedOperationException("Return the statuses that may follow this one");
    }

    public boolean canMoveTo(OrderStatus next) {
        throw new UnsupportedOperationException("Return true only when next is in allowedNext()");
    }

    public boolean isFinal() {
        throw new UnsupportedOperationException("Return true when no status may follow this one");
    }
}
