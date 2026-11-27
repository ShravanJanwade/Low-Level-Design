package dailygrind.rewards;

/** The mobile app checks the same boolean and words it its own way. */
public class MobileApp {
    public String redeem(StampCard card) {
        return card.redeemFreeDrink() ? "Show this screen at the counter" : "Keep collecting stamps";
    }
}
