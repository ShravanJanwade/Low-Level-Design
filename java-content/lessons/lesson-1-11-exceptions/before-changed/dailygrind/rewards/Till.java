package dailygrind.rewards;

/** The till checks the result code and picks a message. */
public class Till {
    public String redeem(StampCard card) {
        return switch (card.redeemFreeDrink()) {
            case REDEEMED -> "Free drink for " + card.id();
            case NOT_ENOUGH_STAMPS -> "Not enough stamps yet";
            case FROZEN -> "This card is frozen";
        };
    }
}
