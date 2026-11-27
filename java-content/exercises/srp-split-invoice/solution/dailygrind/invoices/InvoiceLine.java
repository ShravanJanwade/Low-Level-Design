package dailygrind.invoices;

import java.util.Objects;

/** One line of a catering invoice: what was delivered, its unit price in cents, and how many. */
public record InvoiceLine(String description, long unitPriceCents, int quantity) {
    public InvoiceLine {
        Objects.requireNonNull(description, "description");
        if (unitPriceCents < 0 || quantity < 1) {
            throw new IllegalArgumentException("Price must be 0 or more, quantity at least 1");
        }
    }

    /** The price of the whole line: unit price times quantity. */
    public long amountCents() {
        return unitPriceCents * quantity;
    }
}
