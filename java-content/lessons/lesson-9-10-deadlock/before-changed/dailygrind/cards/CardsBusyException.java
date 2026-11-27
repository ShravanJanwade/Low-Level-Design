package dailygrind.cards;

/** Thrown when a card stays locked by someone else for too long; the customer can try again. */
public class CardsBusyException extends RuntimeException {
    public CardsBusyException() {
        super("the cards are busy; try again in a moment");
    }
}
