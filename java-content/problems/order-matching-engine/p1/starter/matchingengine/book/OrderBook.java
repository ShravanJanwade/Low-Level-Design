package matchingengine.book;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** The order book for one instrument: resting buys and sells, matched by best price, then by time. */
public final class OrderBook {

    /** Matches the order against the other side, rests whatever is left, and returns the trades. */
    public List<Trade> submit(Order order) {
        throw new UnsupportedOperationException(
                "Part 1: match against the best opposite prices, oldest first, then rest the remainder");
    }

    /** The highest price a resting buy offers, if any. */
    public OptionalLong bestBid() {
        throw new UnsupportedOperationException("Part 1: return the highest resting buy price");
    }

    /** The lowest price a resting sell asks, if any. */
    public OptionalLong bestAsk() {
        throw new UnsupportedOperationException("Part 1: return the lowest resting sell price");
    }

    /** The open quantity resting on one side at one price; 0 when nothing rests there. */
    public long quantityAt(Side side, long price) {
        throw new UnsupportedOperationException("Part 1: add up the open quantity resting at this price");
    }
}
