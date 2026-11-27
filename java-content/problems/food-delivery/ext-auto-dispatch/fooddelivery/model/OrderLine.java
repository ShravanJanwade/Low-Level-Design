package fooddelivery.model;

import java.util.Objects;

/** One line of an order: a dish, how many, and its price each at the moment of ordering. */
public record OrderLine(String itemId, String name, int quantity, long unitCents) {
    public OrderLine {
        Objects.requireNonNull(itemId, "itemId");
        Objects.requireNonNull(name, "name");
        if (quantity < 1) {
            throw new IllegalArgumentException("A quantity must be at least 1, got " + quantity);
        }
        if (unitCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + unitCents);
        }
    }

    public long totalCents() {
        return unitCents * quantity;
    }
}
