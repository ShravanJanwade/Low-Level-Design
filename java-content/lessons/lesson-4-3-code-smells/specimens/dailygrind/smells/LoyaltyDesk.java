package dailygrind.smells;

/** The loyalty desk: stamps cards, hands out free drinks and counts its own work. */
public class LoyaltyDesk {
    private static final int STAMPS_PER_FREE_DRINK = 10;

    private int cardsStamped;

    public void stamp(StampCard card) {
        cardsStamped++;
        card.setStamps(card.getStamps() + 1);
        if (card.getStamps() == STAMPS_PER_FREE_DRINK) {
            card.setStamps(0);
            card.setFreeDrinks(card.getFreeDrinks() + 1);
        }
    }

    public int cardsStamped() {
        return cardsStamped;
    }
}
