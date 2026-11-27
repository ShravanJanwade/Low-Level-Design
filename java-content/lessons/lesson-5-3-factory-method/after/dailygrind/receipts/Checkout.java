package dailygrind.receipts;

/** Finishes an order: adds tax, then hands over the receipt that each kind of checkout makes. */
public abstract class Checkout {
    private static final long TAX_PERCENT = 8;

    public final String finish(long subtotalCents) {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("Subtotal cannot be negative: " + subtotalCents);
        }
        long totalCents = subtotalCents + subtotalCents * TAX_PERCENT / 100;
        return createReceipt(totalCents).deliver();
    }

    /** The factory method: each kind of checkout decides which receipt to make. */
    protected abstract Receipt createReceipt(long totalCents);
}
