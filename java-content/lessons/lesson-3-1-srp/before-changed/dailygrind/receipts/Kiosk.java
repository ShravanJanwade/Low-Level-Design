package dailygrind.receipts;

import java.util.List;

/** The self-service screen. It shows the total before the customer pays. */
public class Kiosk {
    private static final int TAX_PERCENT = 8;

    /** Copied from ReceiptPrinter, because print() would file a receipt nobody paid for. */
    public long totalCents(List<OrderLine> lines) {
        long subtotal = 0;
        for (OrderLine line : lines) {
            subtotal += line.amountCents();
        }
        long tax = (subtotal * TAX_PERCENT + 50) / 100; // nearest cent, halves up
        return subtotal + tax;
    }
}
