package matchingengine.book;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.OptionalLong;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Fill-or-kill orders")
class FillOrKillTest {
    private final OrderBook book = new OrderBook();

    @Test
    @DisplayName("a fill-or-kill order that can fill completely trades like a limit order")
    void fills() {
        book.submit(Order.limit("S1", Side.SELL, 101, 5));
        book.submit(Order.limit("S2", Side.SELL, 102, 5));

        List<Trade> trades = book.submit(Order.fillOrKill("F1", Side.BUY, 102, 8));

        assertEquals(List.of(new Trade("F1", "S1", 101, 5), new Trade("F1", "S2", 102, 3)), trades);
    }

    @Test
    @DisplayName("a fill-or-kill order that cannot fill completely trades nothing and changes nothing")
    void killed() {
        book.submit(Order.limit("S1", Side.SELL, 101, 5));
        book.submit(Order.limit("S2", Side.SELL, 105, 5));

        assertEquals(List.of(), book.submit(Order.fillOrKill("F1", Side.BUY, 102, 8)));
        assertEquals(5, book.quantityAt(Side.SELL, 101));
        assertEquals(OptionalLong.empty(), book.bestBid());
    }
}
