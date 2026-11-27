package dailygrind.rewards;

/** The till catches every loyalty rule violation and shows its message. */
public class Till {
    public String redeem(StampCard card) {
        try {
            card.redeemFreeDrink();
            return "Free drink for " + card.id();
        } catch (RewardsException e) {
            return e.getMessage();
        }
    }
}
