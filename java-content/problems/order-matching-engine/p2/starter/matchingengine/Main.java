package matchingengine;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.book.OrderBook;
import matchingengine.model.Order;
import matchingengine.model.OrderType;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** Runs parts 1 and 2: limit orders by price and time, then cancels and market orders. Ticks are cents. */
public final class Main {
    public static void main(String[] args) {
        OrderBook book = new OrderBook();
        submit(book, Order.limit("S1", Side.SELL, 10100, 10));
        submit(book, Order.limit("S2", Side.SELL, 10050, 5));
        submit(book, Order.limit("S3", Side.SELL, 10100, 4));
        submit(book, Order.limit("B1", Side.BUY, 10000, 8));
        printTop(book);
        submit(book, Order.limit("B2", Side.BUY, 10100, 12));
        printTop(book);

        System.out.println("cancel S1: " + book.cancel("S1") + ", cancel S2: " + book.cancel("S2"));
        submit(book, Order.market("M1", Side.BUY, 6));
        printTop(book);
        submit(book, Order.market("M2", Side.SELL, 3));
        printTop(book);
    }

    private static void submit(OrderBook book, Order order) {
        List<Trade> trades = book.submit(order);
        long filled = trades.stream().mapToLong(Trade::quantity).sum();
        StringBuilder line = new StringBuilder(order.id())
                .append(order.side() == Side.BUY ? " buys " : " sells ").append(order.quantity());
        if (order.type() == OrderType.LIMIT) {
            line.append(" at ").append(price(order.price()));
        } else {
            line.append(" at market");
        }
        line.append(trades.isEmpty() ? "" : ": " + describe(trades));
        long left = order.quantity() - filled;
        if (left > 0) {
            line.append(order.type() == OrderType.LIMIT ? (trades.isEmpty() ? ": rests" : ", " + left + " rests")
                    : ", " + left + " dropped");
        }
        System.out.println(line);
    }

    private static String describe(List<Trade> trades) {
        StringBuilder text = new StringBuilder();
        for (Trade trade : trades) {
            text.append(text.length() == 0 ? "" : ", ").append(trade.quantity()).append(" at ")
                    .append(price(trade.price())).append(" (").append(trade.buyOrderId()).append(" from ")
                    .append(trade.sellOrderId()).append(')');
        }
        return text.toString();
    }

    private static void printTop(OrderBook book) {
        System.out.println("  best bid " + price(book.bestBid()) + ", best ask " + price(book.bestAsk()));
    }

    private static String price(OptionalLong ticks) {
        return ticks.isPresent() ? price(ticks.getAsLong()) : "none";
    }

    private static String price(long ticks) {
        return String.format("%d.%02d", ticks / 100, ticks % 100);
    }
}
