package dailygrind.receipts;

/** The counter prints a paper receipt. */
public final class CounterCheckout extends Checkout {
    @Override
    protected Receipt createReceipt(long totalCents) {
        return new PrintedReceipt(totalCents);
    }
}
