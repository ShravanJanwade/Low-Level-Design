package eventbus.events;

import java.util.Objects;

/** The payment for an order was refused. */
public record PaymentFailed(String orderId, String reason) implements OrderEvent {
    public PaymentFailed {
        Objects.requireNonNull(orderId, "orderId");
        Objects.requireNonNull(reason, "reason");
    }
}
