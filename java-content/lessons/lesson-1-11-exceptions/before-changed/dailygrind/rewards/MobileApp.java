package dailygrind.rewards;

/** The mobile app checks the same result code and words it its own way. */
public class MobileApp {
    public String redeem(StampCard card) {
        return switch (card.redeemFreeDrink()) {
            case REDEEMED -> "Show this screen at the counter";
            case NOT_ENOUGH_STAMPS -> "Keep collecting stamps";
            case FROZEN -> "This card is frozen";
        };
    }
}
