package matchingengine.engine;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** Part 3: one order book per symbol, safe to call from many threads, with every trade reported once. */
public final class MatchingEngine implements AutoCloseable {

    public MatchingEngine(TradeListener listener) {
        throw new UnsupportedOperationException("Part 3: keep the listener and get ready to hold one book per symbol");
    }

    /** Matches the order in its symbol's book, tells the listener about each trade, and returns them. */
    public List<Trade> submit(String symbol, Order order) {
        throw new UnsupportedOperationException(
                "Part 3: let one writer at a time change a symbol's book and report its trades");
    }

    /** Removes a resting order from its symbol's book; false when it is not resting there. */
    public boolean cancel(String symbol, String orderId) {
        throw new UnsupportedOperationException("Part 3: cancel through the symbol's writer");
    }

    /** The highest resting buy price for the symbol, if any. */
    public OptionalLong bestBid(String symbol) {
        throw new UnsupportedOperationException("Part 3: read the symbol's best bid safely");
    }

    /** The lowest resting sell price for the symbol, if any. */
    public OptionalLong bestAsk(String symbol) {
        throw new UnsupportedOperationException("Part 3: read the symbol's best ask safely");
    }

    /** The open quantity resting for the symbol on one side at one price. */
    public long quantityAt(String symbol, Side side, long price) {
        throw new UnsupportedOperationException("Part 3: read the symbol's quantity at a price safely");
    }

    /** Stops any threads the engine started; later submits and cancels throw IllegalStateException. */
    @Override
    public void close() {
        throw new UnsupportedOperationException("Part 3: stop any threads you started and refuse new orders");
    }
}
