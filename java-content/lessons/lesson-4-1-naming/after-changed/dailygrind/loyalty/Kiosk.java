package dailygrind.loyalty;

/** The self-service kiosk's loyalty screen. */
public class Kiosk {
    public String welcome(LoyaltyCard card) {
        return "Hi " + card.customerName() + ", " + card.stampsUntilFreeDrink() + " stamps to go";
    }
}
