package dailygrind.orders;

import java.util.EnumSet;
import java.util.Set;

/** allowedNext as a classic switch statement, the only form before Java 14. */
public enum OrderStatus {
    PLACED,
    PAID,
    READY,
    COLLECTED,
    CANCELLED;

    public Set<OrderStatus> allowedNext() {
        switch (this) {
            case PLACED:
                return EnumSet.of(PAID, CANCELLED);
            case PAID:
                return EnumSet.of(READY);
            case READY:
                return EnumSet.of(COLLECTED);
            case COLLECTED:
            case CANCELLED:
                return EnumSet.noneOf(OrderStatus.class);
            default:
                throw new AssertionError("Unknown status " + this);
        }
    }
}
