package dailygrind.kitchen;

import java.util.Objects;

/** One line of an order, such as two lattes. It never changes once made, so anyone may share it. */
public record OrderLine(String drink, int quantity) {
    public OrderLine {
        Objects.requireNonNull(drink, "drink");
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1, was " + quantity);
        }
    }

    /** A new line with the same drink and a different quantity. This line stays as it is. */
    public OrderLine withQuantity(int newQuantity) {
        return new OrderLine(drink, newQuantity);
    }
}
