package dailygrind.orders;

import java.util.Objects;

/** A café order whose event methods follow the order state diagram. */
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
        requireStatus(Status.PLACED, "pay");
        if (cents < priceCents) {
            throw new IllegalArgumentException(
                    "Payment of " + cents + " cents does not cover the price of " + priceCents);
        }
        paidCents = cents;
        status = Status.PAID;
    }

    /** brew [the pantry has beans] / use the beans, call the customer: PAID to READY. */
    public void brew() {
        requireStatus(Status.PAID, "brew");
        if (!pantry.hasBeans()) {
            throw new IllegalStateException("Cannot brew: the pantry is out of beans");
        }
        pantry.useBeans();
        screen.call(customer);
        status = Status.READY;
    }

    /** collect: READY to COLLECTED. */
    public void collect() {
        requireStatus(Status.READY, "collect");
        status = Status.COLLECTED;
    }

    /** cancel: PLACED to CANCELLED. */
    public void cancel() {
        requireStatus(Status.PLACED, "cancel");
        status = Status.CANCELLED;
    }

    private void requireStatus(Status expected, String event) {
        if (status != expected) {
            throw new IllegalStateException("Cannot " + event + " an order that is " + status);
        }
    }
}
