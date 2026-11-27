package dailygrind.loyalty;

/** Prints the last line of a receipt. */
public final class Receipt {
    public String footer(Customer customer) {
        return "Thanks, " + customer.name() + ". " + customer.card().receiptLine();
    }
}
