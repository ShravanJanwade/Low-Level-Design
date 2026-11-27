package dailygrind.invoices;

/** Prices invoices: subtotal, tax and total. Its one reason to change: pricing and tax rules. */
public class InvoiceCalculator {
    private static final int TAX_PERCENT = 8;

    public long subtotalCents(Invoice invoice) {
        return invoice.lines().stream().mapToLong(InvoiceLine::amountCents).sum();
    }

    public long taxCents(Invoice invoice) {
        return (subtotalCents(invoice) * TAX_PERCENT + 50) / 100; // nearest cent, halves up
    }

    public long totalCents(Invoice invoice) {
        return subtotalCents(invoice) + taxCents(invoice);
    }
}
