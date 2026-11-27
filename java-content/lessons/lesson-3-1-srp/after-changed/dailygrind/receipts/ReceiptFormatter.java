package dailygrind.receipts;

/** Lays out a receipt. Its one reason to change: how receipts look. */
public class ReceiptFormatter {
    public String format(int orderNumber, Bill bill) {
        StringBuilder text = new StringBuilder("Daily Grind, order " + orderNumber + "\n");
        for (OrderLine line : bill.lines()) {
            text.append(itemRow(line));
        }
        text.append(row("subtotal", bill.subtotalCents()));
        text.append(row("tax", bill.taxCents()));
        text.append(row("total", bill.totalCents()));
        return text.toString();
    }

    private static String itemRow(OrderLine line) {
        return String.format("%d x %-10s%8s\n", line.quantity(), line.item(), money(line.amountCents()));
    }

    private static String row(String label, long cents) {
        return String.format("%-14s%8s\n", label, money(cents));
    }

    private static String money(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
