package dailygrind.rewards;

/** The mobile app catches the same family of exceptions and shows the same messages. */
public class MobileApp {
    public String redeem(StampCard card) {
        try {
            card.redeemFreeDrink();
            return "Show this screen at the counter";
        } catch (RewardsException e) {
            return e.getMessage();
        }
    }
}
