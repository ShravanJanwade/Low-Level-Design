package dailygrind.loyalty;

/** Writes the loyalty line at the bottom of a receipt. */
public class Receipt {
    public String footer(LoyaltyCard card, long paidCents) {
        return card.customerName() + " paid " + paidCents + " cents. "
                + card.stampsUntilFreeDrink() + " more stamps to a free drink.";
    }
}
