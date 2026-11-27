package dailygrind.receipts;

/** A one-line receipt for a text message: how many items, and the total. */
public final class SmsReceipt implements ReceiptWriter {
    private int items;
    private long totalCents;

    @Override
    public void addLine(String item, long priceCents) {
        items++;
        totalCents += priceCents;
    }

    @Override
    public String finish() {
        return "Daily Grind: " + items + " items, " + totalCents + " cents. Thank you.";
    }
}
