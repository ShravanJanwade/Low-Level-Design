package dailygrind.giftcards;

/** Tops up gift cards from customers' phones. */
public final class PhoneApp {
    /** Adds money; the card guards itself. */
    public void topUp(GiftCard card, long cents) {
        card.topUp(cents);
    }
}
