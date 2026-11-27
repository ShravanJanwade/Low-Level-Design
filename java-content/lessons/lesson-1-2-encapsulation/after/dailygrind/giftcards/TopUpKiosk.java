package dailygrind.giftcards;

/** The self-service kiosk where customers add money to their cards. */
public class TopUpKiosk {
    public void topUp(GiftCard card, long cents) {
        card.load(cents);
    }
}
