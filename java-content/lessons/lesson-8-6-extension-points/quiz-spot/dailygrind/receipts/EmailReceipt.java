package dailygrind.receipts;

/** A receipt sent by email: a subject line, the items, then the total. */
public final class EmailReceipt implements ReceiptWriter {
    private final StringBuilder text = new StringBuilder("Subject: Your Daily Grind receipt\n");
    private long totalCents;

    @Override
    public void addLine(String item, long priceCents) {
        text.append(item).append(": ").append(priceCents).append(" cents\n");
        totalCents += priceCents;
    }

    @Override
    public String finish() {
        return text + "Total: " + totalCents + " cents";
    }
}
