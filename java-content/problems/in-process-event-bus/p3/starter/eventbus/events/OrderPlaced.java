package eventbus.events;

import java.util.Objects;

/** A customer placed an order worth totalCents. */
public record OrderPlaced(String orderId, long totalCents) implements OrderEvent {
    public OrderPlaced {
        Objects.requireNonNull(orderId, "orderId");
    }
}
