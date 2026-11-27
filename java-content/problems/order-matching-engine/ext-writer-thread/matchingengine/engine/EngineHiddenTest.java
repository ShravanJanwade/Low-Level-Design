package matchingengine.engine;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import java.util.OptionalLong;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import matchingengine.exception.DuplicateOrderException;
import matchingengine.model.Order;
import matchingengine.model.Side;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("MatchingEngine, part 3, hidden cases")
class EngineHiddenTest {
    private static final TradeListener IGNORE = (symbol, trade) -> { };

    @Test
    @DisplayName("an order id may be used once per symbol, so two symbols can share it")
    void idsArePerSymbol() {
        try (MatchingEngine engine = new MatchingEngine(IGNORE)) {
            engine.submit("ACME", Order.limit("O1", Side.BUY, 100, 5));
            engine.submit("ZETA", Order.limit("O1", Side.BUY, 100, 5));

            assertThrows(DuplicateOrderException.class,
                    () -> engine.submit("ACME", Order.limit("O1", Side.SELL, 120, 5)));
            assertEquals(OptionalLong.empty(), engine.bestAsk("ACME"));
        }
    }

    @Test
    @DisplayName("after close, submit and cancel throw IllegalStateException")
    void closedEngineRefusesOrders() {
        MatchingEngine engine = new MatchingEngine(IGNORE);
        engine.submit("ACME", Order.limit("B1", Side.BUY, 100, 5));
        engine.close();

        assertThrows(IllegalStateException.class, () -> engine.submit("ACME", Order.limit("B2", Side.BUY, 100, 5)));
        assertThrows(IllegalStateException.class, () -> engine.cancel("ACME", "B1"));
    }

    @Test
    @DisplayName("close can be called twice")
    void closeTwice() {
        MatchingEngine engine = new MatchingEngine(IGNORE);
        engine.close();

        assertDoesNotThrow(engine::close);
    }

    @Test
    @DisplayName("close stops every thread the engine started")
    void closeStopsThreads() throws InterruptedException {
        Set<Thread> before = Set.copyOf(Thread.getAllStackTraces().keySet());
        MatchingEngine engine = new MatchingEngine(IGNORE);
        engine.submit("ACME", Order.limit("S1", Side.SELL, 100, 1));
        engine.submit("ZETA", Order.limit("S1", Side.SELL, 100, 1));
        engine.submit("ACME", Order.limit("B1", Side.BUY, 100, 1));

        engine.close();

        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (true) {
            List<Thread> left = Thread.getAllStackTraces().keySet().stream()
                    .filter(t -> !before.contains(t) && !t.isDaemon() && t.isAlive()).toList();
            if (left.isEmpty()) {
                return;
            }
            if (System.nanoTime() > deadline) {
                fail("close() left these threads running: " + left);
            }
            Thread.sleep(5);
        }
    }

    @Test
    @DisplayName("a missing symbol, order or listener is refused at once")
    void nullsAreRefused() {
        assertThrows(NullPointerException.class, () -> new MatchingEngine(null));
        try (MatchingEngine engine = new MatchingEngine(IGNORE)) {
            assertThrows(NullPointerException.class, () -> engine.submit(null, Order.limit("B1", Side.BUY, 100, 5)));
            assertThrows(NullPointerException.class, () -> engine.submit("ACME", null));
        }
    }
}
