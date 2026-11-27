package dailygrind.loyalty;

/** A stamp card: with nine stamps, the next drink is free, up to the price of a latte. */
public final class StampCard implements LoyaltyCard {
    private static final int STAMPS_FOR_REWARD = 9;
    private static final long REWARD_CAP_CENTS = 450;

    private final int stamps;

    public StampCard(int stamps) {
        if (stamps < 0 || stamps > STAMPS_FOR_REWARD) {
            throw new IllegalArgumentException("stamps must be between 0 and " + STAMPS_FOR_REWARD);
        }
        this.stamps = stamps;
    }

    @Override
    public long rewardCents(long subtotalCents) {
        return stamps == STAMPS_FOR_REWARD ? Math.min(subtotalCents, REWARD_CAP_CENTS) : 0;
    }

    @Override
    public String receiptLine() {
        return "Stamps: " + stamps + " of " + STAMPS_FOR_REWARD;
    }
}
