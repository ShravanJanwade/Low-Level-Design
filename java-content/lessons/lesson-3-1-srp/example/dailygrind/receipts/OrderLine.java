package dailygrind.receipts;

import java.util.Objects;

/** One line of an order: a menu item, its price in cents and how many were ordered. */
public record OrderLine(String item, long priceCents, int quantity) {
    public OrderLine {
        Objects.requireNonNull(item, "item");
        if (priceCents < 0 || quantity < 1) {
            throw new IllegalArgumentException("Price must be 0 or more, quantity at least 1");
        }
    }

    /** The price of the whole line: price times quantity. */
    public long amountCents() {
        return priceCents * quantity;
    }
}
