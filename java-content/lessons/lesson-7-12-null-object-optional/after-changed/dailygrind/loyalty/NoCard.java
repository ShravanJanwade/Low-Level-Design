package dailygrind.loyalty;

/** Stands in for a missing loyalty card: no reward, and an invitation to join. */
public final class NoCard implements LoyaltyCard {
    @Override
    public long rewardCents(long subtotalCents) {
        return 0;
    }

    @Override
    public String receiptLine() {
        return "Ask about our loyalty card";
    }
}
