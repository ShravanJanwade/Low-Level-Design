package matchingengine.book;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Objects;
import java.util.OptionalLong;
import java.util.Set;
import java.util.TreeMap;
import matchingengine.exception.DuplicateOrderException;
import matchingengine.model.Order;
import matchingengine.model.OrderType;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** The order book for one instrument: resting buys and sells, matched by best price, then by time. */
public final class OrderBook {
    private final NavigableMap<Long, PriceLevel> bids = new TreeMap<>(Comparator.reverseOrder());
    private final NavigableMap<Long, PriceLevel> asks = new TreeMap<>();
    private final Map<String, RestingOrder> restingById = new HashMap<>();
    private final Set<String> usedIds = new HashSet<>();

    /** Matches the order against the other side, rests what is left of a limit order, and returns the trades. */
    public List<Trade> submit(Order order) {
        Objects.requireNonNull(order, "order");
        if (!usedIds.add(order.id())) {
            throw new DuplicateOrderException(order.id());
        }
        List<Trade> trades = new ArrayList<>();
        if (order.type() == OrderType.FILL_OR_KILL && available(order) < order.quantity()) {
            return trades;
        }
        long remaining = match(order, trades);
        if (remaining > 0 && order.type() == OrderType.LIMIT) {
            RestingOrder resting = new RestingOrder(order, remaining);
            levels(order.side()).computeIfAbsent(order.price(), PriceLevel::new).add(resting);
            restingById.put(order.id(), resting);
        }
        return trades;
    }

    /** Removes a resting order; false when no order with this id is resting. */
    public boolean cancel(String orderId) {
        RestingOrder order = restingById.remove(Objects.requireNonNull(orderId, "orderId"));
        if (order == null) {
            return false;
        }
        NavigableMap<Long, PriceLevel> side = levels(order.side());
        PriceLevel level = side.get(order.price());
        level.remove(order);
        if (level.isEmpty()) {
            side.remove(order.price());
        }
        return true;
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
            if (maker.remaining() == 0) {
                restingById.remove(maker.id());
            }
            remaining -= quantity;
            if (level.isEmpty()) {
                opposite.pollFirstEntry();
            }
        }
        return remaining;
    }

    /** How much the order could fill right now: the opposite levels it accepts, best first, up to its size. */
    private long available(Order order) {
        long total = 0;
        for (PriceLevel level : levels(order.side().opposite()).values()) {
            if (total >= order.quantity() || !accepts(order, level.price())) {
                break;
            }
            total += level.totalQuantity();
        }
        return total;
    }

    /** A market order accepts any price; a buy accepts up to its limit, and a sell down to its limit. */
    private static boolean accepts(Order order, long price) {
        if (order.type() == OrderType.MARKET) {
            return true;
        }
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
