package matchingengine.model;

import java.util.Objects;

/** One match between a buy and a sell: which orders traded, at what price in ticks, and how much. */
public record Trade(String buyOrderId, String sellOrderId, long price, long quantity) {
    public Trade {
        Objects.requireNonNull(buyOrderId, "buyOrderId");
        Objects.requireNonNull(sellOrderId, "sellOrderId");
        if (price <= 0 || quantity <= 0) {
            throw new IllegalArgumentException("A trade needs a positive price and quantity");
        }
    }
}
