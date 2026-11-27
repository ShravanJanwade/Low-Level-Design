package matchingengine.book;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.exception.DuplicateOrderException;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderBook, part 2: market orders and cancels, hidden cases")
class MarketAndCancelHiddenTest {
    private final OrderBook book = new OrderBook();

    @Test
    @DisplayName("cancelling the only order at a price removes that price level")
    void cancelRemovesTheLevel() {
        book.submit(sell("S1", 101, 5));
        book.submit(sell("S2", 102, 5));

        book.cancel("S1");

        assertEquals(OptionalLong.of(102), book.bestAsk());
    }

    @Test
    @DisplayName("cancelling the same order twice returns false the second time")
    void cancelTwice() {
        book.submit(buy("B1", 100, 5));

        assertTrue(book.cancel("B1"));
        assertFalse(book.cancel("B1"));
    }

    @Test
    @DisplayName("cancelling a partly filled order removes only what is left of it")
    void cancelPartlyFilled() {
        book.submit(sell("S1", 101, 10));
        book.submit(sell("S2", 101, 4));
        book.submit(buy("B1", 101, 6));

        assertTrue(book.cancel("S1"));

        assertEquals(4, book.quantityAt(Side.SELL, 101));
    }

    @Test
    @DisplayName("cancelling an order in the middle of a price keeps the others in time order")
    void cancelInTheMiddle() {
        book.submit(sell("S1", 101, 1));
        book.submit(sell("S2", 101, 1));
        book.submit(sell("S3", 101, 1));
        book.cancel("S2");

        List<Trade> trades = book.submit(buy("B1", 101, 2));

        assertEquals(List.of(new Trade("B1", "S1", 101, 1), new Trade("B1", "S3", 101, 1)), trades);
    }

    @Test
    @DisplayName("a market sell fills against the highest bids")
    void marketSell() {
        book.submit(buy("B1", 99, 5));
        book.submit(buy("B2", 100, 5));

        assertEquals(List.of(new Trade("B2", "M1", 100, 5), new Trade("B1", "M1", 99, 1)),
                book.submit(Order.market("M1", Side.SELL, 6)));
    }

    @Test
    @DisplayName("a market order that sweeps a whole side leaves that side empty")
    void marketSweepsASide() {
        book.submit(sell("S1", 101, 5));
        book.submit(sell("S2", 110, 5));

        book.submit(Order.market("M1", Side.BUY, 10));

        assertEquals(OptionalLong.empty(), book.bestAsk());
    }

    @Test
    @DisplayName("a filled order can no longer be cancelled")
    void filledCannotBeCancelled() {
        book.submit(buy("B1", 100, 5));
        book.submit(sell("S1", 100, 5));

        assertFalse(book.cancel("B1"));
    }

    @Test
    @DisplayName("the id of a cancelled order cannot be used again")
    void cancelledIdStaysUsed() {
        book.submit(buy("B1", 100, 5));
        book.cancel("B1");

        assertThrows(DuplicateOrderException.class, () -> book.submit(buy("B1", 100, 5)));
    }

    @Test
    @DisplayName("a market order with a repeated id is refused and trades nothing")
    void marketWithRepeatedId() {
        book.submit(sell("S1", 101, 5));

        assertThrows(DuplicateOrderException.class, () -> book.submit(Order.market("S1", Side.BUY, 5)));
        assertEquals(5, book.quantityAt(Side.SELL, 101));
    }

    @Test
    @DisplayName("a market order has no price, and a market order with one is refused")
    void marketHasNoPrice() {
        assertEquals(0, Order.market("M1", Side.BUY, 5).price());
        assertThrows(IllegalArgumentException.class,
                () -> new Order("M2", Side.BUY, matchingengine.model.OrderType.MARKET, 100, 5));
    }

    private static Order buy(String id, long price, long quantity) {
        return Order.limit(id, Side.BUY, price, quantity);
    }

    private static Order sell(String id, long price, long quantity) {
        return Order.limit(id, Side.SELL, price, quantity);
    }
}
