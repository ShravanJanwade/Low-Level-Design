package dailygrind.giftcards;

/** Charges drinks to gift cards at the counter. */
public class Till {
    public void pay(GiftCard card, long priceCents) {
        if (priceCents > card.balanceCents) {
            throw new IllegalArgumentException("Card " + card.code + " can't cover " + priceCents + " cents");
        }
        card.balanceCents -= priceCents;
    }
}
