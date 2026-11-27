package dailygrind.preorders;

import java.util.Objects;

/** One line of a pre-order: a pastry and how many of it. */
public record PreOrderItem(Pastry pastry, int quantity) {
    public PreOrderItem {
        Objects.requireNonNull(pastry, "pastry");
        if (quantity < 1) {
            throw new IllegalArgumentException("quantity must be at least 1");
        }
    }

    public long subtotalCents() {
        return pastry.priceCents() * quantity;
    }
}
