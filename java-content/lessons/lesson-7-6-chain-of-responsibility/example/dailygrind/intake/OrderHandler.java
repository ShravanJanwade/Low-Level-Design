package dailygrind.intake;

import java.util.Objects;

/** One step in an intake chain. It answers for an order or passes it to the next handler. */
public abstract class OrderHandler {
    private OrderHandler next;

    /** Links the next handler and returns it, so a chain reads in order. */
    public final OrderHandler then(OrderHandler next) {
        this.next = Objects.requireNonNull(next, "next");
        return next;
    }

    /** Returns what happened to the order. */
    public abstract String handle(Order order);

    /** Hands the order to the next handler, or rejects it when the chain has run out. */
    protected final String passOn(Order order) {
        if (next == null) {
            return "#" + order.number() + " rejected: no handler took it";
        }
        return next.handle(order);
    }
}
