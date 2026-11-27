package dailygrind.cafe;

import java.util.Objects;

/** One line of an order: an item and how many. Only an Order creates these. */
record OrderLine(MenuItem item, int quantity) {
    OrderLine {
        Objects.requireNonNull(item, "item");
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1");
        }
    }

    long subtotalCents() {
        return item.priceCents() * quantity;
    }
}
