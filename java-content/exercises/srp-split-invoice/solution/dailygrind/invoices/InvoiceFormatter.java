package dailygrind.invoices;

import java.util.Objects;

/** Lays out an invoice as text. Its one reason to change: how invoices look. */
public class InvoiceFormatter {
    private final InvoiceCalculator calculator;

    public InvoiceFormatter(InvoiceCalculator calculator) {
        this.calculator = Objects.requireNonNull(calculator, "calculator");
    }

    public String format(Invoice invoice) {
        StringBuilder text =
                new StringBuilder("Invoice " + invoice.number() + " for " + invoice.customer() + "\n");
        for (InvoiceLine line : invoice.lines()) {
            text.append(lineRow(line));
        }
        text.append(row("subtotal", calculator.subtotalCents(invoice)));
        text.append(row("tax", calculator.taxCents(invoice)));
        text.append(row("total", calculator.totalCents(invoice)));
        return text.toString();
    }

    private static String lineRow(InvoiceLine line) {
        String amount = money(line.amountCents());
        return String.format("%d x %-14s%10s\n", line.quantity(), line.description(), amount);
    }

    private static String row(String label, long cents) {
        return String.format("%-18s%10s\n", label, money(cents));
    }

    private static String money(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
