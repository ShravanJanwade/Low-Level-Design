package matchingengine.book;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderBook, part 2: market orders and cancels")
class MarketAndCancelTest {
    private final OrderBook book = new OrderBook();

    @Test
    @DisplayName("a market buy fills against the lowest asks, whatever their price")
    void marketBuyTakesTheBestAsks() {
        book.submit(sell("S1", 105, 5));
        book.submit(sell("S2", 101, 5));

        List<Trade> trades = book.submit(Order.market("M1", Side.BUY, 8));

        assertEquals(List.of(new Trade("M1", "S2", 101, 5), new Trade("M1", "S1", 105, 3)), trades);
    }

    @Test
    @DisplayName("what a market order cannot fill is dropped, never rested")
    void marketRemainderIsDropped() {
        book.submit(sell("S1", 101, 5));

        book.submit(Order.market("M1", Side.BUY, 8));

        assertEquals(OptionalLong.empty(), book.bestBid());
        assertEquals(OptionalLong.empty(), book.bestAsk());
    }

    @Test
    @DisplayName("a market order against an empty side trades nothing and leaves nothing")
    void marketAgainstAnEmptySide() {
        book.submit(buy("B1", 99, 5));

        assertEquals(List.of(), book.submit(Order.market("M1", Side.BUY, 5)));
        assertEquals(OptionalLong.of(99), book.bestBid());
        assertEquals(5, book.quantityAt(Side.BUY, 99));
    }

    @Test
    @DisplayName("cancel removes a resting order and returns true")
    void cancelRemovesAnOrder() {
        book.submit(buy("B1", 100, 5));
        book.submit(buy("B2", 99, 5));

        assertTrue(book.cancel("B1"));
        assertEquals(OptionalLong.of(99), book.bestBid());
        assertEquals(0, book.quantityAt(Side.BUY, 100));
    }

    @Test
    @DisplayName("cancelling an id that is not resting returns false")
    void cancelUnknown() {
        book.submit(sell("S1", 101, 5));
        book.submit(buy("B1", 101, 5));

        assertFalse(book.cancel("X9"));
        assertFalse(book.cancel("S1"));
    }

    @Test
    @DisplayName("after a cancel, the next order at that price is first in line")
    void nextInLine() {
        book.submit(sell("S1", 101, 5));
        book.submit(sell("S2", 101, 5));
        book.cancel("S1");

        assertEquals(List.of(new Trade("B1", "S2", 101, 3)), book.submit(buy("B1", 101, 3)));
        assertEquals(2, book.quantityAt(Side.SELL, 101));
    }

    private static Order buy(String id, long price, long quantity) {
        return Order.limit(id, Side.BUY, price, quantity);
    }

    private static Order sell(String id, long price, long quantity) {
        return Order.limit(id, Side.SELL, price, quantity);
    }
}
