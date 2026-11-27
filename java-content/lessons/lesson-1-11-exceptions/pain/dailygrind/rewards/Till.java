package dailygrind.rewards;

/** The till. It redeems the free drink and hands it over. */
public class Till {
    public String redeem(StampCard card, String drink) {
        card.redeemFreeDrink(); // the boolean is ignored
        return "Free " + drink + " for " + card.id();
    }
}
