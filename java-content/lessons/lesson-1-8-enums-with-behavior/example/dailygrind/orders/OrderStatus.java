package dailygrind.orders;

import java.util.EnumSet;
import java.util.Set;

/** The statuses a Daily Grind order moves through. Each one knows its label and what may follow it. */
public enum OrderStatus {
    PLACED("Order received"),
    PAID("In the queue"),
    READY("Ready to collect"),
    COLLECTED("Collected"),
    CANCELLED("Cancelled");

    private final String label;

    OrderStatus(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public Set<OrderStatus> allowedNext() {
        return switch (this) {
            case PLACED -> EnumSet.of(PAID, CANCELLED);
            case PAID -> EnumSet.of(READY);
            case READY -> EnumSet.of(COLLECTED);
            case COLLECTED, CANCELLED -> EnumSet.noneOf(OrderStatus.class);
        };
    }

    public boolean canMoveTo(OrderStatus next) {
        return allowedNext().contains(next);
    }
}
