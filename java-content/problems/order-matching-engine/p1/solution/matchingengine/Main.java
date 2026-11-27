package matchingengine;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.book.OrderBook;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;

/** Runs part 1: limit orders rest, cross and fill by price, then time. Prices are ticks of one cent. */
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
        submit(book, Order.limit("S4", Side.SELL, 9900, 10));
        printTop(book);
    }

    private static void submit(OrderBook book, Order order) {
        List<Trade> trades = book.submit(order);
        String verb = order.side() == Side.BUY ? " buys " : " sells ";
        System.out.println(order.id() + verb + order.quantity() + " at " + price(order.price())
                + (trades.isEmpty() ? ": rests" : ": " + describe(trades)));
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
