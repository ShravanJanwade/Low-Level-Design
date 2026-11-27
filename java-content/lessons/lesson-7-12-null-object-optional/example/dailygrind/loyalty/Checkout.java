package dailygrind.loyalty;

/** Totals an order, letting the customer's card take off its reward. */
public final class Checkout {
    public long totalCents(Customer customer, long subtotalCents) {
        return subtotalCents - customer.card().rewardCents(subtotalCents);
    }
}
