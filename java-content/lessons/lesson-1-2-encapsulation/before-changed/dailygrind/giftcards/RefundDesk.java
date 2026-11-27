package dailygrind.giftcards;

/** Puts the price of a returned drink back on the card it was paid with. */
public class RefundDesk {
    public void refund(GiftCard card, long priceCents) {
        if (card.balanceCents + priceCents > GiftCard.MAX_BALANCE_CENTS) {
            throw new IllegalArgumentException("a card holds at most " + GiftCard.MAX_BALANCE_CENTS + " cents");
        }
        card.balanceCents += priceCents;
    }
}
