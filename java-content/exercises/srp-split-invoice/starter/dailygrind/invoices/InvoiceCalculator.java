package dailygrind.invoices;

/** Prices invoices: subtotal, tax and total. Its one reason to change: pricing and tax rules. */
public class InvoiceCalculator {
    public long subtotalCents(Invoice invoice) {
        throw new UnsupportedOperationException("Move the subtotal here from Invoice");
    }

    public long taxCents(Invoice invoice) {
        throw new UnsupportedOperationException("Move the 8% tax rule here from Invoice");
    }

    public long totalCents(Invoice invoice) {
        throw new UnsupportedOperationException("Move the total here from Invoice");
    }
}
