package dailygrind.receipts;

/** A receipt for the till printer: one item per line, then the total. */
public final class PaperReceipt implements ReceiptWriter {
    private final StringBuilder text = new StringBuilder();
    private long totalCents;

    @Override
    public void addLine(String item, long priceCents) {
        text.append(item).append(' ').append(priceCents).append('\n');
        totalCents += priceCents;
    }

    @Override
    public String finish() {
        return text + "TOTAL " + totalCents;
    }
}
