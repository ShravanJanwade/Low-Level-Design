package dailygrind.invoices;

import java.util.List;
import java.util.Map;
import java.util.Objects;

/** A catering invoice that also prices itself, lays itself out and saves itself. */
public class Invoice {
    private static final int TAX_PERCENT = 8;

    private final String number;
    private final String customer;
    private final List<InvoiceLine> lines;

    public Invoice(String number, String customer, List<InvoiceLine> lines) {
        this.number = Objects.requireNonNull(number, "number");
        this.customer = Objects.requireNonNull(customer, "customer");
        this.lines = List.copyOf(lines);
    }

    public String number() {
        return number;
    }

    public String customer() {
        return customer;
    }

    public List<InvoiceLine> lines() {
        return lines;
    }

    public long subtotalCents() {
        long subtotal = 0;
        for (InvoiceLine line : lines) {
            subtotal += line.amountCents();
        }
        return subtotal;
    }

    public long taxCents() {
        return (subtotalCents() * TAX_PERCENT + 50) / 100; // nearest cent, halves up
    }

    public long totalCents() {
        return subtotalCents() + taxCents();
    }

    public String format() {
        StringBuilder text = new StringBuilder("Invoice " + number + " for " + customer + "\n");
        for (InvoiceLine line : lines) {
            String amount = money(line.amountCents());
            text.append(String.format("%d x %-14s%10s\n", line.quantity(), line.description(), amount));
        }
        text.append(String.format("%-18s%10s\n", "subtotal", money(subtotalCents())));
        text.append(String.format("%-18s%10s\n", "tax", money(taxCents())));
        text.append(String.format("%-18s%10s\n", "total", money(totalCents())));
        return text.toString();
    }

    public void saveTo(Map<String, Invoice> store) {
        store.put(number, this);
    }

    private static String money(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
