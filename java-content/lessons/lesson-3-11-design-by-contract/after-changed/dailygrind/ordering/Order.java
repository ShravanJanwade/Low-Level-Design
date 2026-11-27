package dailygrind.ordering;

import java.util.Objects;

/**
 * A latte order that guards its own contract.
 *
 * <p>Invariant: a named customer, 1 to 20 cups, and once paid, always paid.
 */
public final class Order {
    private static final long LATTE_CENTS = 450;
    private static final int MAX_CUPS = 20;

    private final String customer;
    private final int cups;
    private boolean paid;

    /** Requires a named customer and 1 to 20 cups. */
    public Order(String customer, int cups) {
        this.customer = Objects.requireNonNull(customer, "customer");
        if (customer.isBlank()) {
            throw new IllegalArgumentException("customer must have a name");
        }
        if (cups < 1 || cups > MAX_CUPS) {
            throw new IllegalArgumentException("cups must be 1 to " + MAX_CUPS + ", was " + cups);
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
