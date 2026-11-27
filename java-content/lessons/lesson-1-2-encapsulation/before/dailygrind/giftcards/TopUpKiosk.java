package dailygrind.giftcards;

/** The self-service kiosk where customers add money to their cards. */
public class TopUpKiosk {
    public void topUp(GiftCard card, long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("a top-up must be more than 0 cents");
        }
        card.balanceCents += cents;
    }
}
