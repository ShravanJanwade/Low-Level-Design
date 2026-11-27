package matchingengine.model;

import java.util.Objects;

/** A request to trade: an id, a side, a type, a limit price in whole ticks (0 for market), and a quantity. */
public record Order(String id, Side side, OrderType type, long price, long quantity) {
    public Order {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(side, "side");
        Objects.requireNonNull(type, "type");
        if (id.isBlank()) {
            throw new IllegalArgumentException("An order needs an id");
        }
        if (type != OrderType.MARKET && price <= 0) {
            throw new IllegalArgumentException("A limit price must be at least one tick, got " + price);
        }
        if (type == OrderType.MARKET && price != 0) {
            throw new IllegalArgumentException("A market order has no price, got " + price);
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("A quantity must be positive, got " + quantity);
        }
    }

    /** A limit order: buy at this price or lower, or sell at this price or higher. */
    public static Order limit(String id, Side side, long price, long quantity) {
        return new Order(id, side, OrderType.LIMIT, price, quantity);
    }

    /** A market order: trade now at the best prices on the other side, and drop whatever is left. */
    public static Order market(String id, Side side, long quantity) {
        return new Order(id, side, OrderType.MARKET, 0, quantity);
    }

    /** A fill-or-kill order: trade the whole quantity now within the limit price, or trade nothing. */
    public static Order fillOrKill(String id, Side side, long price, long quantity) {
        return new Order(id, side, OrderType.FILL_OR_KILL, price, quantity);
    }
}
