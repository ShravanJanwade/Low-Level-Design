package dailygrind.invoices;

import java.util.Objects;

/** Lays out an invoice as text. Its one reason to change: how invoices look. */
public class InvoiceFormatter {
    private final InvoiceCalculator calculator;

    public InvoiceFormatter(InvoiceCalculator calculator) {
        this.calculator = Objects.requireNonNull(calculator, "calculator");
    }

    public String format(Invoice invoice) {
        throw new UnsupportedOperationException(
                "Move Invoice.format() here, and ask the calculator for the numbers");
    }
}
