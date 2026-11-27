package dailygrind.giftcards;

/** Tops up gift cards from customers' phones. */
public final class PhoneApp {
    /** Adds money, locking the card the same way the till does. */
    public void topUp(GiftCard card, long cents) {
        synchronized (card) {
            card.setBalanceCents(card.getBalanceCents() + cents);
        }
    }
}
