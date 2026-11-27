package dailygrind.loyalty;

/** A customer's loyalty card: what it takes off an order and what it prints on the receipt. */
public interface LoyaltyCard {
    long rewardCents(long subtotalCents);

    String receiptLine();
}
