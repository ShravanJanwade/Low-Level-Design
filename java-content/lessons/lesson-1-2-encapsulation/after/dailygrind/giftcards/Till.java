package dailygrind.giftcards;

/** Charges drinks to gift cards at the counter. */
public class Till {
    public void pay(GiftCard card, long priceCents) {
        card.spend(priceCents);
    }
}
