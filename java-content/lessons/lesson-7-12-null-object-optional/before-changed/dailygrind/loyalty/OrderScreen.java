package dailygrind.loyalty;

/** The screen above the counter that shows whose drink is being made. */
public final class OrderScreen {
    public String banner(Customer customer) {
        LoyaltyCard card = customer.card();
        String loyalty = card == null ? "Ask about our loyalty card" : card.receiptLine();
        return customer.name() + ": your drink is on its way. " + loyalty;
    }
}
