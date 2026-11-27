package dailygrind.rewards;

/** Thrown when a card is redeemed before it has enough stamps. */
public class NotEnoughStampsException extends RewardsException {
    public NotEnoughStampsException(String cardId, int stamps, int needed) {
        super("Card " + cardId + " has " + stamps + " of " + needed + " stamps");
    }
}
