package dailygrind.receipts;

import java.util.List;

/** Prices an order. Its one reason to change: the café's pricing and tax rules. */
public class BillCalculator {
    private static final int TAX_PERCENT = 8;

    public Bill bill(List<OrderLine> lines) {
        long subtotal = lines.stream().mapToLong(OrderLine::amountCents).sum();
        long tax = (subtotal * TAX_PERCENT + 50) / 100; // nearest cent, halves up
        return new Bill(lines, subtotal, tax);
    }
}
