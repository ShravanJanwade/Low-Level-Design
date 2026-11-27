package dailygrind.rewards;

/** A loyalty card: ten stamps earn a free drink. */
public class StampCard {
    static final int STAMPS_PER_DRINK = 10;

    private final String id;
    private int stamps;
    private boolean frozen;

    public StampCard(String id, int stamps) {
        this.id = id;
        this.stamps = stamps;
    }

    public String id() {
        return id;
    }

    public void freeze() {
        frozen = true;
    }

    /** Says what happened, because a boolean could no longer tell the callers why. */
    public RedeemResult redeemFreeDrink() {
        if (frozen) {
            return RedeemResult.FROZEN;
        }
        if (stamps < STAMPS_PER_DRINK) {
            return RedeemResult.NOT_ENOUGH_STAMPS;
        }
        stamps -= STAMPS_PER_DRINK;
        return RedeemResult.REDEEMED;
    }
}
