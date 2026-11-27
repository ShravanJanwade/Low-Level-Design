package matchingengine.book;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.OptionalLong;
import java.util.Random;
import matchingengine.exception.DuplicateOrderException;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderBook, part 1, hidden cases")
class OrderBookHiddenTest {
    private final OrderBook book = new OrderBook();

    @Test
    @DisplayName("a sell matches the highest bids first, each at the bid's own price")
    void sellMatchesHighestBids() {
        book.submit(buy("B1", 99, 5));
        book.submit(buy("B2", 101, 5));
        book.submit(buy("B3", 100, 5));

        List<Trade> trades = book.submit(sell("S1", 100, 8));

        assertEquals(List.of(new Trade("B2", "S1", 101, 5), new Trade("B3", "S1", 100, 3)), trades);
        assertEquals(OptionalLong.of(100), book.bestBid());
    }

    @Test
    @DisplayName("an empty book has no best bid and no best ask")
    void emptyBook() {
        assertEquals(OptionalLong.empty(), book.bestBid());
        assertEquals(OptionalLong.empty(), book.bestAsk());
        assertEquals(0, book.quantityAt(Side.BUY, 100));
    }

    @Test
    @DisplayName("quantityAt adds up every order resting at a price, and is 0 at other prices")
    void quantityAtSumsAPrice() {
        book.submit(buy("B1", 100, 3));
        book.submit(buy("B2", 100, 4));
        book.submit(buy("B3", 99, 9));

        assertEquals(7, book.quantityAt(Side.BUY, 100));
        assertEquals(0, book.quantityAt(Side.BUY, 98));
        assertEquals(0, book.quantityAt(Side.SELL, 100));
    }

    @Test
    @DisplayName("a price level that is filled completely disappears")
    void filledLevelDisappears() {
        book.submit(sell("S1", 101, 5));
        book.submit(sell("S2", 102, 5));

        book.submit(buy("B1", 101, 5));

        assertEquals(OptionalLong.of(102), book.bestAsk());
        assertEquals(0, book.quantityAt(Side.SELL, 101));
    }

    @Test
    @DisplayName("an incoming order that fills exactly leaves nothing behind")
    void exactFill() {
        book.submit(sell("S1", 101, 5));

        book.submit(buy("B1", 101, 5));

        assertEquals(OptionalLong.empty(), book.bestBid());
        assertEquals(OptionalLong.empty(), book.bestAsk());
    }

    @Test
    @DisplayName("a sell priced below the best bid trades at the bid's higher price")
    void sellTradesAtTheBid() {
        book.submit(buy("B1", 100, 5));

        assertEquals(List.of(new Trade("B1", "S1", 100, 5)), book.submit(sell("S1", 95, 5)));
    }

    @Test
    @DisplayName("a repeated order id is refused and changes nothing")
    void repeatedIdIsRefused() {
        book.submit(sell("S1", 101, 5));

        assertThrows(DuplicateOrderException.class, () -> book.submit(buy("S1", 101, 5)));
        assertEquals(5, book.quantityAt(Side.SELL, 101));
        assertEquals(OptionalLong.empty(), book.bestBid());
    }

    @Test
    @DisplayName("an id stays used after its order has filled")
    void filledIdStaysUsed() {
        book.submit(sell("S1", 101, 5));
        book.submit(buy("B1", 101, 5));

        assertThrows(DuplicateOrderException.class, () -> book.submit(buy("B1", 99, 1)));
    }

    @Test
    @DisplayName("a partly filled buy keeps its priority over a later buy at the same price")
    void partlyFilledBuyKeepsPriority() {
        book.submit(buy("B1", 100, 10));
        book.submit(sell("S1", 100, 3));
        book.submit(buy("B2", 100, 10));

        assertEquals(List.of(new Trade("B1", "S2", 100, 7), new Trade("B2", "S2", 100, 1)),
                book.submit(sell("S2", 100, 8)));
    }

    @Test
    @DisplayName("after hundreds of random orders, the book never crosses and no quantity is lost")
    void neverCrosses() {
        Random random = new Random(42);
        long bought = 0;
        long sold = 0;
        long traded = 0;
        for (int i = 0; i < 400; i++) {
            Side side = random.nextBoolean() ? Side.BUY : Side.SELL;
            long quantity = 1 + random.nextInt(9);
            long price = 95 + random.nextInt(11);
            for (Trade trade : book.submit(Order.limit("O" + i, side, price, quantity))) {
                traded += trade.quantity();
            }
            bought += side == Side.BUY ? quantity : 0;
            sold += side == Side.SELL ? quantity : 0;
            if (book.bestBid().isPresent() && book.bestAsk().isPresent()) {
                assertTrue(book.bestBid().getAsLong() < book.bestAsk().getAsLong(), "the book crossed after O" + i);
            }
        }
        assertEquals(bought, traded + resting(Side.BUY));
        assertEquals(sold, traded + resting(Side.SELL));
    }

    @Test
    @DisplayName("an order needs a positive price and quantity")
    void orderValidation() {
        assertThrows(IllegalArgumentException.class, () -> Order.limit("B1", Side.BUY, 0, 5));
        assertThrows(IllegalArgumentException.class, () -> Order.limit("B1", Side.BUY, 100, 0));
    }

    private long resting(Side side) {
        long total = 0;
        for (long price = 95; price <= 105; price++) {
            total += book.quantityAt(side, price);
        }
        return total;
    }

    private static Order buy(String id, long price, long quantity) {
        return Order.limit(id, Side.BUY, price, quantity);
    }

    private static Order sell(String id, long price, long quantity) {
        return Order.limit(id, Side.SELL, price, quantity);
    }
}
