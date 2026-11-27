package matchingengine.model;

import java.util.Objects;

/** A request to trade: an id, a side, a limit price in whole ticks, and a quantity. */
public record Order(String id, Side side, long price, long quantity) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(side, "side");
        if (id.isBlank()) {
            throw new IllegalArgumentException("An order needs an id");
        }
        if (price <= 0) {
            throw new IllegalArgumentException("A limit price must be at least one tick, got " + price);
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("A quantity must be positive, got " + quantity);
        }
    }

    /** A limit order: buy at this price or lower, or sell at this price or higher. */
    public static Order limit(String id, Side side, long price, long quantity) {
        return new Order(id, side, price, quantity);
    }
}
