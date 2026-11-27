package dailygrind.discounts;

import java.util.Objects;

/** One line of an order: an item, its category, its price in cents and how many were ordered. */
public record OrderLine(String item, Category category, long priceCents, int quantity) {
    public OrderLine {
        Objects.requireNonNull(item, "item");
        Objects.requireNonNull(category, "category");
        if (priceCents < 0 || quantity < 1) {
            throw new IllegalArgumentException("Price must be 0 or more, quantity at least 1");
        }
    }

    public long amountCents() {
        return priceCents * quantity;
    }
}
