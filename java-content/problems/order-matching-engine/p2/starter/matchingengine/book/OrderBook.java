package matchingengine.book;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.NavigableMap;
import java.util.Objects;
import java.util.OptionalLong;
import java.util.Set;
import java.util.TreeMap;
import matchingengine.exception.DuplicateOrderException;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** The order book for one instrument: resting buys and sells, matched by best price, then by time. */
public final class OrderBook {
    private final NavigableMap<Long, PriceLevel> bids = new TreeMap<>(Comparator.reverseOrder());
    private final NavigableMap<Long, PriceLevel> asks = new TreeMap<>();
    private final Set<String> usedIds = new HashSet<>();

    /** Matches the order against the other side, rests whatever is left, and returns the trades. */
    public List<Trade> submit(Order order) {
        Objects.requireNonNull(order, "order");
        if (!usedIds.add(order.id())) {
            throw new DuplicateOrderException(order.id());
        }
        List<Trade> trades = new ArrayList<>();
        long remaining = match(order, trades);
        if (remaining > 0) {
            levels(order.side()).computeIfAbsent(order.price(), PriceLevel::new)
                    .add(new RestingOrder(order, remaining));
        }
        return trades;
    }

    /** Part 2: removes a resting order; false when no order with this id is resting. */
    public boolean cancel(String orderId) {
        throw new UnsupportedOperationException("Part 2: find the resting order by id and take it out of its level");
    }

    /** The highest price a resting buy offers, if any. */
    public OptionalLong bestBid() {
        return bids.isEmpty() ? OptionalLong.empty() : OptionalLong.of(bids.firstKey());
    }

    /** The lowest price a resting sell asks, if any. */
    public OptionalLong bestAsk() {
        return asks.isEmpty() ? OptionalLong.empty() : OptionalLong.of(asks.firstKey());
    }

    /** The open quantity resting on one side at one price; 0 when nothing rests there. */
    public long quantityAt(Side side, long price) {
        PriceLevel level = levels(Objects.requireNonNull(side, "side")).get(price);
        return level == null ? 0 : level.totalQuantity();
    }

    /** Fills the order against the best opposite prices it accepts, and returns what is left of it. */
    private long match(Order order, List<Trade> trades) {
        NavigableMap<Long, PriceLevel> opposite = levels(order.side().opposite());
        long remaining = order.quantity();
        while (remaining > 0 && !opposite.isEmpty() && accepts(order, opposite.firstKey())) {
            PriceLevel level = opposite.firstEntry().getValue();
            RestingOrder maker = level.oldest();
            long quantity = Math.min(remaining, maker.remaining());
            trades.add(trade(order, maker, level.price(), quantity));
            level.fillOldest(quantity);
            remaining -= quantity;
            if (level.isEmpty()) {
                opposite.pollFirstEntry();
            }
        }
        return remaining;
    }

    /** A buy accepts any price up to its limit, and a sell any price down to its limit. */
    private static boolean accepts(Order order, long price) {
        return order.side() == Side.BUY ? price <= order.price() : price >= order.price();
    }

    /** A trade at the resting order's price, with the buy and sell ids the right way round. */
    private static Trade trade(Order incoming, RestingOrder maker, long price, long quantity) {
        return incoming.side() == Side.BUY
                ? new Trade(incoming.id(), maker.id(), price, quantity)
                : new Trade(maker.id(), incoming.id(), price, quantity);
    }

    /** Bids are sorted highest first and asks lowest first, so firstKey is always the best price. */
    private NavigableMap<Long, PriceLevel> levels(Side side) {
        return side == Side.BUY ? bids : asks;
    }
}
