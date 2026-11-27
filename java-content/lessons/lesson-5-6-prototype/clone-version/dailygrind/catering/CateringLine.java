package dailygrind.catering;

import java.util.Objects;

/** One line of a catering order, copied with clone() instead of a copy constructor. */
public final class CateringLine implements Cloneable {
    private final String item;
    private int quantity;

    public CateringLine(String item, int quantity) {
        this.item = Objects.requireNonNull(item, "item");
        this.quantity = quantity;
    }

    @Override
    public CateringLine clone() {
        try {
            return (CateringLine) super.clone();
        } catch (CloneNotSupportedException e) {
            throw new AssertionError("CateringLine implements Cloneable", e);
        }
    }

    public int quantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    @Override
    public String toString() {
        return quantity + " " + item;
    }
}
