package dailygrind.giftcards;

/** Charges gift cards at the counter. */
public final class Till {
    /** Takes a payment; the card guards itself. */
    public long charge(GiftCard card, long cents) {
        return card.pay(cents);
    }
}
