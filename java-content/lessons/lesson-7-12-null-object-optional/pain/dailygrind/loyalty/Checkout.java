package dailygrind.loyalty;

/** Totals an order, letting the customer's card, if there is one, take off its reward. */
public final class Checkout {
    public long totalCents(Customer customer, long subtotalCents) {
        LoyaltyCard card = customer.card();
        if (card == null) {
            return subtotalCents;
        }
        return subtotalCents - card.rewardCents(subtotalCents);
    }
}
