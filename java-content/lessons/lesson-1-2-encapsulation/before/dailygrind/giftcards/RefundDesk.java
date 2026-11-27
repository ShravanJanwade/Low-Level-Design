package dailygrind.giftcards;

/** Puts the price of a returned drink back on the card it was paid with. */
public class RefundDesk {
    public void refund(GiftCard card, long priceCents) {
        card.balanceCents += priceCents;
    }
}
