package matchingengine.engine;

import java.util.List;
import java.util.Objects;
import java.util.OptionalLong;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.function.Function;
import matchingengine.book.OrderBook;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/**
 * One order book per symbol, safe to call from many threads. Each book is its own lock, so a
 * symbol has one writer at a time while different symbols trade in parallel.
 */
public final class MatchingEngine implements AutoCloseable {
    private final TradeListener listener;
    private final ConcurrentMap<String, OrderBook> books = new ConcurrentHashMap<>();
    private volatile boolean closed;

    public MatchingEngine(TradeListener listener) {
        this.listener = Objects.requireNonNull(listener, "listener");
    }

    /** Matches the order in its symbol's book, tells the listener about each trade, and returns them. */
    public List<Trade> submit(String symbol, Order order) {
        Objects.requireNonNull(order, "order");
        OrderBook book = openBook(symbol);
        synchronized (book) { // guards this symbol's book: matching and reporting form one step
            List<Trade> trades = book.submit(order);
            for (Trade trade : trades) {
                listener.onTrade(symbol, trade);
            }
            return trades;
        }
    }

    /** Removes a resting order from its symbol's book; false when it is not resting there. */
    public boolean cancel(String symbol, String orderId) {
        OrderBook book = openBook(symbol);
        synchronized (book) {
            return book.cancel(orderId);
        }
    }

    /** The highest resting buy price for the symbol, if any. */
    public OptionalLong bestBid(String symbol) {
        return read(symbol, OrderBook::bestBid, OptionalLong.empty());
    }

    /** The lowest resting sell price for the symbol, if any. */
    public OptionalLong bestAsk(String symbol) {
        return read(symbol, OrderBook::bestAsk, OptionalLong.empty());
    }

    /** The open quantity resting for the symbol on one side at one price. */
    public long quantityAt(String symbol, Side side, long price) {
        Objects.requireNonNull(side, "side");
        return read(symbol, book -> book.quantityAt(side, price), 0L);
    }

    /** No threads to stop here, since callers do the matching; later submits and cancels are refused. */
    @Override
    public void close() {
        closed = true;
    }

    /** The symbol's book, created on first use; computeIfAbsent makes exactly one book per symbol. */
    private OrderBook openBook(String symbol) {
        Objects.requireNonNull(symbol, "symbol");
        if (closed) {
            throw new IllegalStateException("The engine is closed");
        }
        return books.computeIfAbsent(symbol, s -> new OrderBook());
    }

    /** Reads a symbol's book under its lock, or answers for an empty book when nobody traded it yet. */
    private <T> T read(String symbol, Function<OrderBook, T> query, T whenEmpty) {
        OrderBook book = books.get(Objects.requireNonNull(symbol, "symbol"));
        if (book == null) {
            return whenEmpty;
        }
        synchronized (book) {
            return query.apply(book);
        }
    }
}
