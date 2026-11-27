package dailygrind.receipts;

import java.util.ArrayList;
import java.util.List;

/** Prices an order, lays out its receipt and files a copy: three jobs in one class. */
public class ReceiptPrinter {
    private static final int TAX_PERCENT = 8;
    private final List<String> archive = new ArrayList<>();

    public String print(int orderNumber, List<OrderLine> lines) {
        StringBuilder text = new StringBuilder("Daily Grind, order " + orderNumber + "\n");
        long subtotal = 0;
        for (OrderLine line : lines) {
            long amount = line.amountCents();
            subtotal += amount;
            text.append(String.format("%d x %-10s%8s\n", line.quantity(), line.item(), money(amount)));
        }
        long tax = (subtotal * TAX_PERCENT + 50) / 100; // nearest cent, halves up
        text.append(String.format("%-14s%8s\n", "subtotal", money(subtotal)));
        text.append(String.format("%-14s%8s\n", "tax", money(tax)));
        text.append(String.format("%-14s%8s\n", "total", money(subtotal + tax)));
        archive.add(text.toString());
        return text.toString();
    }

    public int receiptsFiled() {
        return archive.size();
    }

    private static String money(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
