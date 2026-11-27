package dailygrind.ordering;

import java.util.Objects;

/** One line on an order: a drink, its price per cup, and how many cups. */
public final class LineItem {
    private final String drink;
    private final long unitPriceCents;
    private final int quantity;

    public LineItem(String drink, long unitPriceCents, int quantity) {
        if (unitPriceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1");
        }
        this.drink = Objects.requireNonNull(drink, "drink");
        this.unitPriceCents = unitPriceCents;
        this.quantity = quantity;
    }

    public String drink() {
        return drink;
    }

    public long totalCents() {
        return unitPriceCents * quantity;
    }
}
