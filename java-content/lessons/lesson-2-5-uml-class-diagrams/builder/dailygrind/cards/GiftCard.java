package dailygrind.cards;

/** A prepaid gift card. Spending takes money off its balance. */
public final class GiftCard extends Card implements Redeemable {
    public static final long MAX_BALANCE_CENTS = 50_000;

    private long balanceCents;

    public GiftCard(String number, long balanceCents) {
        super(number);
        if (balanceCents < 0 || balanceCents > MAX_BALANCE_CENTS) {
            throw new IllegalArgumentException("balance must be 0 to " + MAX_BALANCE_CENTS + " cents");
        }
        this.balanceCents = balanceCents;
    }

    @Override
    public long redeem(long amountCents) {
        long spent = Math.min(amountCents, balanceCents);
        balanceCents -= spent;
        return spent;
    }

    @Override
    public String describe() {
        return "Gift card " + number + ": " + balanceCents + " cents left";
    }
}
