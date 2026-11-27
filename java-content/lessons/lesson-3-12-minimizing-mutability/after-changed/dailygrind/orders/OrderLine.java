package dailygrind.orders;

import java.util.Objects;

/** One line of an order: a drink, how many, and the price of one. It never changes once made. */
public record OrderLine(String drink, int quantity, long unitCents) {
    public OrderLine {
        Objects.requireNonNull(drink, "drink");
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1, was " + quantity);
        }
        if (unitCents <= 0) {
            throw new IllegalArgumentException("unitCents must be positive, was " + unitCents);
        }
    }

    /** A new line with a different quantity. This line stays exactly as it is. */
    public OrderLine withQuantity(int newQuantity) {
        return new OrderLine(drink, newQuantity, unitCents);
    }

    public long totalCents() {
        return quantity * unitCents;
    }
}
