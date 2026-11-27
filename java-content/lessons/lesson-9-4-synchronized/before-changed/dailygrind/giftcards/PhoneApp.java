package dailygrind.giftcards;

/** Tops up gift cards from customers' phones. */
public final class PhoneApp {
    /** Adds money, locking the card the same way the till does, and adds its own statement line. */
    public void topUp(GiftCard card, long cents) {
        synchronized (card) {
            card.setBalanceCents(card.getBalanceCents() + cents);
            card.addLine("top-up " + cents);
        }
    }
}
