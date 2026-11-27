package dailygrind.tiers;

/** Rings up a customer's order with their loyalty discount, and greets them by tier. */
public class Till {
    public long totalCents(Customer customer, long subtotalCents) {
        return subtotalCents - subtotalCents * customer.discountPercent() / 100;
    }

    public String badge(Customer customer) {
        return customer.badge();
    }
}
