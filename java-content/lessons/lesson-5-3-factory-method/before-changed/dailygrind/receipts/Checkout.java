package dailygrind.receipts;

/** Finishes an order: adds tax, then builds and hands over the right receipt. */
public final class Checkout {
    private static final long TAX_PERCENT = 8;

    public String finish(long subtotalCents, String channel, String email) {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("Subtotal cannot be negative: " + subtotalCents);
        }
        long totalCents = subtotalCents + subtotalCents * TAX_PERCENT / 100;
        Receipt receipt;
        if (channel.equals("COUNTER")) {
            receipt = new PrintedReceipt(totalCents);
        } else if (channel.equals("APP")) {
            receipt = new EmailReceipt(email, totalCents);
        } else if (channel.equals("KIOSK")) {
            receipt = new QrReceipt(totalCents);
        } else {
            throw new IllegalArgumentException("Unknown channel: " + channel);
        }
        return receipt.deliver();
    }
}
