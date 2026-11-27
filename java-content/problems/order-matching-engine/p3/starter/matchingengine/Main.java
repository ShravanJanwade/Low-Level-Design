package matchingengine;

import java.util.List;
import java.util.Map;
import java.util.OptionalLong;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.LongAdder;
import matchingengine.book.OrderBook;
import matchingengine.engine.MatchingEngine;
import matchingengine.engine.TradeListener;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** Runs every part: price-time matching, a cancel and market orders, then four traders at once. */
public final class Main {
    private static final int ORDERS_PER_TRADER = 50;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        OrderBook book = new OrderBook();
        submit(book, Order.limit("S1", Side.SELL, 10100, 10));
        submit(book, Order.limit("S2", Side.SELL, 10050, 5));
        submit(book, Order.limit("B1", Side.BUY, 10000, 8));
        submit(book, Order.limit("B2", Side.BUY, 10100, 12));
        System.out.println("cancel S1: " + book.cancel("S1") + ", cancel S2: " + book.cancel("S2"));
        submit(book, Order.market("M1", Side.SELL, 10));
        System.out.println("  best bid " + price(book.bestBid()) + ", best ask " + price(book.bestAsk()));
        tradersAtOnce();
    }

    /** A buyer and a seller on each of two symbols, all at once, each sending 50 orders of 1 share. */
    private static void tradersAtOnce() throws InterruptedException, ExecutionException {
        Map<String, LongAdder> heard = new ConcurrentHashMap<>();
        TradeListener counter = (symbol, trade) -> heard.computeIfAbsent(symbol, s -> new LongAdder()).increment();
        try (MatchingEngine engine = new MatchingEngine(counter)) {
            ExecutorService traders = Executors.newFixedThreadPool(4);
            try {
                List<Callable<Void>> jobs = List.of(
                        trader(engine, "ACME", Side.BUY, 10100), trader(engine, "ACME", Side.SELL, 10100),
                        trader(engine, "ZETA", Side.BUY, 2500), trader(engine, "ZETA", Side.SELL, 2500));
                for (Future<Void> job : traders.invokeAll(jobs)) {
                    job.get();
                }
            } finally {
                traders.shutdown();
                traders.awaitTermination(5, TimeUnit.SECONDS);
            }
            System.out.println("4 traders at once, " + ORDERS_PER_TRADER + " orders each:");
            for (String symbol : List.of("ACME", "ZETA")) {
                System.out.println("  " + symbol + ": the listener heard " + heard.get(symbol) + " trades; best bid "
                        + price(engine.bestBid(symbol)) + ", best ask " + price(engine.bestAsk(symbol)));
            }
        }
    }

    private static Callable<Void> trader(MatchingEngine engine, String symbol, Side side, long price) {
        return () -> {
            for (int i = 1; i <= ORDERS_PER_TRADER; i++) {
                engine.submit(symbol, Order.limit(symbol + "-" + side + "-" + i, side, price, 1));
            }
            return null;
        };
    }

    private static void submit(OrderBook book, Order order) {
        List<Trade> trades = book.submit(order);
        StringBuilder line = new StringBuilder(order.id()).append(order.side() == Side.BUY ? " buys " : " sells ")
                .append(order.quantity()).append(order.price() == 0 ? " at market" : " at " + price(order.price()));
        for (Trade trade : trades) {
            line.append(trade == trades.get(0) ? ": " : ", ").append(trade.quantity()).append(" at ")
                    .append(price(trade.price())).append(" (").append(trade.buyOrderId()).append(" from ")
                    .append(trade.sellOrderId()).append(')');
        }
        if (trades.isEmpty()) {
            line.append(order.price() == 0 ? ": nothing to trade against" : ": rests");
        }
        System.out.println(line);
    }

    private static String price(OptionalLong ticks) {
        return ticks.isPresent() ? price(ticks.getAsLong()) : "none";
    }

    private static String price(long ticks) {
        return String.format("%d.%02d", ticks / 100, ticks % 100);
    }
}
