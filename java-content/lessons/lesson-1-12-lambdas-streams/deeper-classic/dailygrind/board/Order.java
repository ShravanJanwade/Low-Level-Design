package dailygrind.board;

import java.util.Objects;

/** The Order record written as a classic final class, for Java 8 to 15. */
public final class Order {
    private final String customer;
    private final String drink;
    private final long totalCents;
    private final boolean paid;

    public Order(String customer, String drink, long totalCents, boolean paid) {
        this.customer = Objects.requireNonNull(customer, "customer");
        this.drink = Objects.requireNonNull(drink, "drink");
        if (totalCents < 0) {
            throw new IllegalArgumentException("totalCents must not be negative");
        }
        this.totalCents = totalCents;
        this.paid = paid;
    }

    public String customer() {
        return customer;
    }

    public String drink() {
        return drink;
    }

    public long totalCents() {
        return totalCents;
    }

    public boolean paid() {
        return paid;
    }
}
