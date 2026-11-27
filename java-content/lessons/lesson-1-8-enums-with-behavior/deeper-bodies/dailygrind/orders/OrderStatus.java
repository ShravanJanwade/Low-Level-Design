package dailygrind.orders;

import java.util.EnumSet;
import java.util.Set;

/** The same statuses with constant-specific bodies: each constant overrides allowedNext itself. */
public enum OrderStatus {
    PLACED("Order received") {
        @Override
        public Set<OrderStatus> allowedNext() {
            return EnumSet.of(PAID, CANCELLED);
        }
    },
    PAID("In the queue") {
        @Override
        public Set<OrderStatus> allowedNext() {
            return EnumSet.of(READY);
        }
    },
    READY("Ready to collect") {
        @Override
        public Set<OrderStatus> allowedNext() {
            return EnumSet.of(COLLECTED);
        }
    },
    COLLECTED("Collected") {
        @Override
        public Set<OrderStatus> allowedNext() {
            return EnumSet.noneOf(OrderStatus.class);
        }
    },
    CANCELLED("Cancelled") {
        @Override
        public Set<OrderStatus> allowedNext() {
            return EnumSet.noneOf(OrderStatus.class);
        }
    };

    private final String label;

    OrderStatus(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }

    /** No body here: every constant must provide one, or the enum does not compile. */
    public abstract Set<OrderStatus> allowedNext();

    public boolean canMoveTo(OrderStatus next) {
        return allowedNext().contains(next);
    }
}
