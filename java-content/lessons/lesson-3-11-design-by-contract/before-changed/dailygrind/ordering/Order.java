package dailygrind.ordering;

/** A latte order. It trusts whatever its callers hand it. */
public class Order {
    private static final long LATTE_CENTS = 450;

    private final String customer;
    private final int cups;
    private boolean paid;

    public Order(String customer, int cups) {
        this.customer = customer;
        this.cups = cups;
    }

    public long totalCents() {
        return cups * LATTE_CENTS;
    }

    /** Takes payment and returns the change. */
    public long pay(long tenderedCents) {
        paid = true;
        return tenderedCents - totalCents();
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
