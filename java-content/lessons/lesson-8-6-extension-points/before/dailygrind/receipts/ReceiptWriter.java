package dailygrind.receipts;

/** Builds one receipt in one format, line by line. A writer is used for a single sale. */
public interface ReceiptWriter {
    void addLine(String item, long priceCents);

    String finish();
}
