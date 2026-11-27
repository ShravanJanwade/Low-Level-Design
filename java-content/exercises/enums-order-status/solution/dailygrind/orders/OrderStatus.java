package dailygrind.orders;

import java.util.EnumSet;
import java.util.Set;

/** Every status a Daily Grind order can have. Each one knows which statuses may follow it. */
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

    /** A new set on every call, so no caller can change the rules for everyone else. */
    public Set<OrderStatus> allowedNext() {
        return switch (this) {
            case PLACED -> EnumSet.of(PAID, CANCELLED);
            case PAID -> EnumSet.of(BREWING, REFUNDED);
            case BREWING -> EnumSet.of(READY);
            case READY -> EnumSet.of(COLLECTED);
            case COLLECTED, CANCELLED, REFUNDED -> EnumSet.noneOf(OrderStatus.class);
        };
    }

    public boolean canMoveTo(OrderStatus next) {
        return allowedNext().contains(next);
    }

    public boolean isFinal() {
        return allowedNext().isEmpty();
    }
}
