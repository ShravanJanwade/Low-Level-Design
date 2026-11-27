package dailygrind.rewards;

/** Thrown when a card reported lost is used. */
public class CardFrozenException extends RewardsException {
    public CardFrozenException(String cardId) {
        super("Card " + cardId + " is frozen. Ask a barista for help.");
    }
}
