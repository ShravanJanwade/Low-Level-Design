package dailygrind.loyalty;

/** Prints the last line of a receipt. */
public final class Receipt {
    public String footer(Customer customer) {
        LoyaltyCard card = customer.card();
        if (card == null) {
            return "Thanks, " + customer.name() + ". Ask about our loyalty card";
        }
        return "Thanks, " + customer.name() + ". " + card.receiptLine();
    }
}
