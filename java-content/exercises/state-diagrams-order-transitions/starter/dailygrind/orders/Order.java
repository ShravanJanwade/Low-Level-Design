package dailygrind.orders;

import java.util.Objects;

/** A café order whose event methods must follow the order state diagram. */
public final class Order {
    /** The states from the diagram. COLLECTED and CANCELLED are the end states. */
    public enum Status {
        PLACED,
        PAID,
        READY,
        COLLECTED,
        CANCELLED
    }

    private final String customer;
    private final long priceCents;
    private final Pantry pantry;
    private final PickupScreen screen;
    private Status status = Status.PLACED;
    private long paidCents;

    public Order(String customer, long priceCents, Pantry pantry, PickupScreen screen) {
        if (priceCents <= 0) {
            throw new IllegalArgumentException("price must be positive");
        }
        this.customer = Objects.requireNonNull(customer, "customer");
        this.priceCents = priceCents;
        this.pantry = Objects.requireNonNull(pantry, "pantry");
        this.screen = Objects.requireNonNull(screen, "screen");
    }

    public Status status() {
        return status;
    }

    public long paidCents() {
        return paidCents;
    }

    /** pay [cents covers the price] / record the payment: PLACED to PAID. */
    public void pay(long cents) {
        throw new UnsupportedOperationException(
                "Follow the diagram: PLACED to PAID, only if cents covers the price");
    }

    /** brew [the pantry has beans] / use the beans, call the customer: PAID to READY. */
    public void brew() {
        throw new UnsupportedOperationException(
                "Follow the diagram: PAID to READY, only if the pantry has beans");
    }

    /** collect: READY to COLLECTED. */
    public void collect() {
        throw new UnsupportedOperationException("Follow the diagram: READY to COLLECTED");
    }

    /** cancel: PLACED to CANCELLED. */
    public void cancel() {
        throw new UnsupportedOperationException("Follow the diagram: PLACED to CANCELLED");
    }
}
