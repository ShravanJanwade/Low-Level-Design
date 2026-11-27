package dailygrind.ordering;

import java.util.Objects;

/**
 * A latte order that guards its own contract.
 *
 * <p>Invariant: a named customer, at least one cup, and once paid, always paid.
 */
public final class Order {
    private static final long LATTE_CENTS = 450;

    private final String customer;
    private final int cups;
    private boolean paid;

    /** Requires a named customer and at least one cup. */
    public Order(String customer, int cups) {
        this.customer = Objects.requireNonNull(customer, "customer");
        if (customer.isBlank()) {
            throw new IllegalArgumentException("customer must have a name");
        }
        if (cups < 1) {
            throw new IllegalArgumentException("cups must be at least 1, was " + cups);
        }
        this.cups = cups;
    }

    public long totalCents() {
        return cups * LATTE_CENTS;
    }

    /**
     * Requires an unpaid order and at least the total. Ensures the order is paid and returns the
     * change, which is never negative.
     */
    public long pay(long tenderedCents) {
        if (paid) {
            throw new IllegalStateException("this order is already paid");
        }
        long total = totalCents();
        if (tenderedCents < total) {
            throw new IllegalArgumentException("short by " + (total - tenderedCents) + " cents");
        }
        paid = true;
        return tenderedCents - total;
    }

    public String customer() {
        return customer;
    }

    public int cups() {
        return cups;
    }

    public boolean isPaid() {
        return paid;
    }
}
