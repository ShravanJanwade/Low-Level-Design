package matchingengine.engine;

import java.util.List;
import java.util.Objects;
import java.util.OptionalLong;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/**
 * One order book per symbol, each owned by its own writer thread. Callers never take a lock: they
 * queue work for the symbol's writer, and submitAsync lets them carry on without waiting at all.
 */
public final class MatchingEngine implements AutoCloseable {
    private final TradeListener listener;
    private final ConcurrentMap<String, SymbolWriter> writers = new ConcurrentHashMap<>();
    private volatile boolean closed;

    public MatchingEngine(TradeListener listener) {
        this.listener = Objects.requireNonNull(listener, "listener");
    }

    /** Queues the order on its symbol's writer and returns at once; the future completes with the trades. */
    public CompletableFuture<List<Trade>> submitAsync(String symbol, Order order) {
        Objects.requireNonNull(order, "order");
        return writer(symbol).run(book -> {
            List<Trade> trades = book.submit(order);
            trades.forEach(trade -> listener.onTrade(symbol, trade));
            return trades;
        });
    }

    /** Matches the order on its symbol's writer, waits for it, and returns the trades. */
    public List<Trade> submit(String symbol, Order order) {
        return await(submitAsync(symbol, order));
    }

    /** Removes a resting order from its symbol's book; false when it is not resting there. */
    public boolean cancel(String symbol, String orderId) {
        Objects.requireNonNull(orderId, "orderId");
        return await(writer(symbol).run(book -> book.cancel(orderId)));
    }

    /** The highest resting buy price for the symbol, if any. */
    public OptionalLong bestBid(String symbol) {
        SymbolWriter writer = writers.get(Objects.requireNonNull(symbol, "symbol"));
        return writer == null ? OptionalLong.empty() : await(writer.run(book -> book.bestBid()));
    }

    /** The lowest resting sell price for the symbol, if any. */
    public OptionalLong bestAsk(String symbol) {
        SymbolWriter writer = writers.get(Objects.requireNonNull(symbol, "symbol"));
        return writer == null ? OptionalLong.empty() : await(writer.run(book -> book.bestAsk()));
    }

    /** The open quantity resting for the symbol on one side at one price. */
    public long quantityAt(String symbol, Side side, long price) {
        Objects.requireNonNull(side, "side");
        SymbolWriter writer = writers.get(Objects.requireNonNull(symbol, "symbol"));
        return writer == null ? 0 : await(writer.run(book -> book.quantityAt(side, price)));
    }

    /** Refuses new orders, lets each writer finish what is queued, and stops every writer thread. */
    @Override
    public void close() {
        closed = true;
        try {
            for (SymbolWriter writer : writers.values()) {
                writer.stop();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private SymbolWriter writer(String symbol) {
        Objects.requireNonNull(symbol, "symbol");
        if (closed) {
            throw new IllegalStateException("The engine is closed");
        }
        return writers.computeIfAbsent(symbol, SymbolWriter::new);
    }

    /** Waits for the writer's answer and rethrows its exception as it was, such as a duplicate id. */
    private static <T> T await(CompletableFuture<T> future) {
        try {
            return future.join();
        } catch (CompletionException e) {
            if (e.getCause() instanceof RuntimeException cause) {
                throw cause;
            }
            throw e;
        }
    }
}
