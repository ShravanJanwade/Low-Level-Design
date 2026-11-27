package dailygrind.rewards;

/** The till checks the boolean and picks a message. */
public class Till {
    public String redeem(StampCard card) {
        if (!card.redeemFreeDrink()) {
            return "Not enough stamps yet";
        }
        return "Free drink for " + card.id();
    }
}
