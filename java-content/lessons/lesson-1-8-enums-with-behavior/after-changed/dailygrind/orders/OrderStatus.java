package dailygrind.orders;

import java.util.EnumSet;
import java.util.Set;

/** Every status an order can have, with its label, its next steps and whether baristas work on it. */
public enum OrderStatus {
    PLACED("Order received"),
    PAID("In the queue"),
    BREWING("Being made"),
    READY("Ready to collect"),
    COLLECTED("Collected");

    private static final Set<OrderStatus> FOR_BARISTAS = EnumSet.of(PAID, BREWING);

    private final String label;

    OrderStatus(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    public boolean needsBarista() {
        return FOR_BARISTAS.contains(this);
    }

    public Set<OrderStatus> allowedNext() {
        return switch (this) {
            case PLACED -> EnumSet.of(PAID);
            case PAID -> EnumSet.of(BREWING);
            case BREWING -> EnumSet.of(READY);
            case READY -> EnumSet.of(COLLECTED);
            case COLLECTED -> EnumSet.noneOf(OrderStatus.class);
        };
    }

    public boolean canMoveTo(OrderStatus next) {
        return allowedNext().contains(next);
    }
}
