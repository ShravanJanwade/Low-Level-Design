package dailygrind.catering;

import java.util.Objects;

/** One line of a catering order: an item and how many to prepare. */
public final class CateringLine {
    private final String item;
    private int quantity;

    public CateringLine(String item, int quantity) {
        this.item = Objects.requireNonNull(item, "item");
        setQuantity(quantity);
    }

    /** Copy constructor: a new line with the same item and quantity. */
    public CateringLine(CateringLine original) {
        this(original.item, original.quantity);
    }

    public String item() {
        return item;
    }

    public int quantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        if (quantity < 0) {
            throw new IllegalArgumentException("quantity must not be negative");
        }
        this.quantity = quantity;
    }

    @Override
    public String toString() {
        return quantity + " " + item;
    }
}
