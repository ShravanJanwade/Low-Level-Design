package matchingengine.book;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderBook, part 1")
class OrderBookTest {
    private final OrderBook book = new OrderBook();

    @Test
    @DisplayName("a buy below the best ask rests on the book and trades nothing")
    void buyBelowTheAskRests() {
        book.submit(sell("S1", 101, 10));

        List<Trade> trades = book.submit(buy("B1", 100, 5));

        assertEquals(List.of(), trades);
        assertEquals(OptionalLong.of(100), book.bestBid());
        assertEquals(OptionalLong.of(101), book.bestAsk());
    }

    @Test
    @DisplayName("a buy at the best ask trades at that price")
    void buyAtTheAskTrades() {
        book.submit(sell("S1", 101, 10));

        assertEquals(List.of(new Trade("B1", "S1", 101, 10)), book.submit(buy("B1", 101, 10)));
        assertEquals(OptionalLong.empty(), book.bestAsk());
    }

    @Test
    @DisplayName("a buy priced above the best ask trades at the resting sell's lower price")
    void tradesAtTheRestingPrice() {
        book.submit(sell("S1", 101, 10));

        assertEquals(List.of(new Trade("B1", "S1", 101, 10)), book.submit(buy("B1", 105, 10)));
    }

    @Test
    @DisplayName("orders at the same price fill oldest first")
    void oldestFirst() {
        book.submit(sell("S1", 101, 5));
        book.submit(sell("S2", 101, 5));

        assertEquals(List.of(new Trade("B1", "S1", 101, 5)), book.submit(buy("B1", 101, 5)));
    }

    @Test
    @DisplayName("a large buy sweeps several price levels, best price first")
    void sweepsLevels() {
        book.submit(sell("S1", 103, 5));
        book.submit(sell("S2", 101, 5));
        book.submit(sell("S3", 102, 5));

        List<Trade> trades = book.submit(buy("B1", 103, 12));

        assertEquals(List.of(new Trade("B1", "S2", 101, 5), new Trade("B1", "S3", 102, 5),
                new Trade("B1", "S1", 103, 2)), trades);
        assertEquals(3, book.quantityAt(Side.SELL, 103));
    }

    @Test
    @DisplayName("a partly filled resting order keeps its place at the front of its price")
    void partialFillKeepsItsPlace() {
        book.submit(sell("S1", 101, 10));
        book.submit(sell("S2", 101, 10));
        book.submit(buy("B1", 101, 4));

        List<Trade> trades = book.submit(buy("B2", 101, 7));

        assertEquals(List.of(new Trade("B2", "S1", 101, 6), new Trade("B2", "S2", 101, 1)), trades);
    }

    @Test
    @DisplayName("the unfilled part of an incoming order rests at its limit price")
    void remainderRests() {
        book.submit(sell("S1", 101, 4));

        book.submit(buy("B1", 102, 10));

        assertEquals(OptionalLong.of(102), book.bestBid());
        assertEquals(6, book.quantityAt(Side.BUY, 102));
        assertEquals(OptionalLong.empty(), book.bestAsk());
    }

    @Test
    @DisplayName("bestBid is the highest buy and bestAsk is the lowest sell")
    void bestPrices() {
        book.submit(buy("B1", 98, 1));
        book.submit(buy("B2", 99, 1));
        book.submit(sell("S1", 102, 1));
        book.submit(sell("S2", 101, 1));

        assertEquals(OptionalLong.of(99), book.bestBid());
        assertEquals(OptionalLong.of(101), book.bestAsk());
    }

    private static Order buy(String id, long price, long quantity) {
        return Order.limit(id, Side.BUY, price, quantity);
    }

    private static Order sell(String id, long price, long quantity) {
        return Order.limit(id, Side.SELL, price, quantity);
    }
}
