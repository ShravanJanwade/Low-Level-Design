package dailygrind.giftcards;

/** Charges drinks to gift cards. It asks the card to spend; it never touches the balance. */
public class Till {
    public void pay(GiftCard card, long priceCents) {
        card.spend(priceCents);
    }
}
