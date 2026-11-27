package dailygrind.rewards;

/** Thrown when a card is redeemed before it has enough stamps. Unchecked: callers can check first. */
public class NotEnoughStampsException extends RuntimeException {
    private final int missing;

    public NotEnoughStampsException(String cardId, int stamps, int needed) {
        super("Card " + cardId + " has " + stamps + " of " + needed + " stamps");
        this.missing = needed - stamps;
    }

    public int missing() {
        return missing;
    }
}
