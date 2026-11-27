package matchingengine.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.OptionalLong;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MatchingEngine, part 3")
class EngineTest {
    private final List<String> heard = new ArrayList<>();
    private final MatchingEngine engine = new MatchingEngine((symbol, trade) -> heard.add(symbol + " " + trade));

    @AfterEach
    void closeEngine() {
        engine.close();
    }

    @Test
    @DisplayName("each symbol has its own book")
    void booksPerSymbol() {
        engine.submit("ACME", sell("S1", 101, 5));

        assertEquals(List.of(), engine.submit("ZETA", buy("B1", 101, 5)));
        assertEquals(OptionalLong.of(101), engine.bestAsk("ACME"));
        assertEquals(OptionalLong.of(101), engine.bestBid("ZETA"));
        assertEquals(OptionalLong.empty(), engine.bestBid("ACME"));
    }

    @Test
    @DisplayName("the listener hears every trade with its symbol, in the order the trades happened")
    void listenerHearsTrades() {
        engine.submit("ACME", sell("S1", 101, 5));
        engine.submit("ACME", sell("S2", 102, 5));
        engine.submit("ZETA", sell("Z1", 50, 5));

        engine.submit("ACME", buy("B1", 102, 8));
        engine.submit("ZETA", buy("B2", 50, 1));

        assertEquals(List.of("ACME " + new Trade("B1", "S1", 101, 5), "ACME " + new Trade("B1", "S2", 102, 3),
                "ZETA " + new Trade("B2", "Z1", 50, 1)), heard);
    }

    @Test
    @DisplayName("submit returns the same trades the listener heard")
    void submitReturnsTheTrades() {
        engine.submit("ACME", sell("S1", 101, 5));

        List<Trade> trades = engine.submit("ACME", Order.market("M1", Side.BUY, 2));

        assertEquals(List.of(new Trade("M1", "S1", 101, 2)), trades);
        assertEquals(List.of("ACME " + trades.get(0)), heard);
        assertEquals(3, engine.quantityAt("ACME", Side.SELL, 101));
    }

    @Test
    @DisplayName("cancel reaches only the named symbol's book")
    void cancelPerSymbol() {
        engine.submit("ACME", buy("B1", 100, 5));
        engine.submit("ZETA", buy("B1", 100, 5));

        assertTrue(engine.cancel("ACME", "B1"));

        assertEquals(OptionalLong.empty(), engine.bestBid("ACME"));
        assertEquals(OptionalLong.of(100), engine.bestBid("ZETA"));
        assertFalse(engine.cancel("ACME", "B1"));
    }

    @Test
    @DisplayName("a symbol nobody has traded has an empty book")
    void unknownSymbol() {
        assertEquals(OptionalLong.empty(), engine.bestBid("NONE"));
        assertEquals(OptionalLong.empty(), engine.bestAsk("NONE"));
        assertEquals(0, engine.quantityAt("NONE", Side.BUY, 100));
        assertFalse(engine.cancel("NONE", "X1"));
    }

    private static Order buy(String id, long price, long quantity) {
        return Order.limit(id, Side.BUY, price, quantity);
    }

    private static Order sell(String id, long price, long quantity) {
        return Order.limit(id, Side.SELL, price, quantity);
    }
}
