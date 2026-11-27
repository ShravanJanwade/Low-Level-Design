package matchingengine.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.OptionalLong;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("MatchingEngine, several traders at once")
class ConcurrentSubmitTest {
    /** Every trader thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private MatchingEngine engine;

    @AfterEach
    void closeEngine() {
        if (engine != null) {
            engine.close();
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two buyers race for two resting sells: each sell fills once, and their trades never overlap")
    void twoBuyersTwoSells() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GatedListener listener = new GatedListener("ACME");
        engine = new MatchingEngine(listener);
        warmUp(engine);
        engine.submit("ACME", Order.limit("S1", Side.SELL, 100, 10));
        engine.submit("ACME", Order.limit("S2", Side.SELL, 101, 10));
        Outcomes outcomes = new Outcomes();
        List<Thread> traders = new ArrayList<>();
        try {
            traders.add(startTrader(() -> engine.submit("ACME", Order.limit("B1", Side.BUY, 101, 10)), outcomes));
            traders.add(startTrader(() -> engine.submit("ACME", Order.limit("B2", Side.BUY, 101, 10)), outcomes));
            waitUntil(() -> listener.settled(traders),
                    "each trader should be inside a trade or waiting for ACME's writer");
        } finally {
            listener.open();
        }
        awaitFinished(traders);

        assertEquals(List.of(), outcomes.problems());
        assertEquals(List.of(), listener.overlaps(), "two ACME trades reached the listener at the same time");
        List<Trade> trades = outcomes.trades();
        assertEquals(List.of("S1", "S2"), trades.stream().map(Trade::sellOrderId).sorted().toList(),
                "each resting sell should fill exactly once");
        assertEquals(List.of("B1", "B2"), trades.stream().map(Trade::buyOrderId).sorted().toList());
        assertEquals(sorted(trades), listener.heard("ACME").stream().sorted().toList(),
                "the listener should hear exactly the trades that submit returned");
        assertEquals(OptionalLong.empty(), engine.bestBid("ACME"));
        assertEquals(OptionalLong.empty(), engine.bestAsk("ACME"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow trade on one symbol does not hold up another symbol")
    void symbolsDoNotWaitForEachOther() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GatedListener listener = new GatedListener("ACME");
        engine = new MatchingEngine(listener);
        engine.submit("ACME", Order.limit("S1", Side.SELL, 100, 10));
        Outcomes outcomes = new Outcomes();
        List<Thread> traders = new ArrayList<>();
        try {
            traders.add(startTrader(() -> engine.submit("ACME", Order.limit("B1", Side.BUY, 100, 10)), outcomes));
            waitUntil(listener::holdingATrade, "the ACME trade should reach the listener");
            Thread zeta = startTrader(() -> engine.submit("ZETA", Order.limit("Z1", Side.BUY, 50, 5)), outcomes);
            traders.add(zeta);
            zeta.join(2_000);
            assertFalse(zeta.isAlive(), "a ZETA order waited for an ACME trade: give each symbol its own writer");
            assertEquals(OptionalLong.of(50), engine.bestBid("ZETA"));
        } finally {
            listener.open();
        }
        awaitFinished(traders);

        assertEquals(List.of(), outcomes.problems());
        assertEquals(1, listener.heard("ACME").size());
    }

    /** A trade on another symbol first, so every class the race needs is already loaded. */
    private static void warmUp(MatchingEngine engine) {
        engine.submit("WARM", Order.limit("W1", Side.SELL, 100, 1));
        engine.submit("WARM", Order.limit("W2", Side.BUY, 100, 1));
    }

    private static List<String> sorted(List<Trade> trades) {
        return trades.stream().map(Trade::toString).sorted().toList();
    }

    /**
     * Holds every trade of one symbol inside onTrade until the test opens the gate, and records any
     * trade of that symbol that arrives while another is still inside.
     */
    private static final class GatedListener implements TradeListener {
        private final String gatedSymbol;
        private final CountDownLatch gate = new CountDownLatch(1);
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final AtomicInteger inside = new AtomicInteger();
        private final Queue<String> heard = new ConcurrentLinkedQueue<>();
        private final Queue<String> overlaps = new ConcurrentLinkedQueue<>();

        GatedListener(String gatedSymbol) {
            this.gatedSymbol = gatedSymbol;
        }

        @Override
        public void onTrade(String symbol, Trade trade) {
            heard.add(symbol + "|" + trade);
            if (!symbol.equals(gatedSymbol)) {
                return;
            }
            if (inside.incrementAndGet() > 1) {
                overlaps.add(trade.toString());
            }
            arrived.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } finally {
                inside.decrementAndGet();
            }
        }

        /** True once every trader is inside a trade, waiting for a lock or a writer, or done. */
        boolean settled(List<Thread> traders) {
            return traders.stream().allMatch(t -> arrived.contains(t) || waiting(t) || !t.isAlive());
        }

        boolean holdingATrade() {
            return !arrived.isEmpty();
        }

        List<String> heard(String symbol) {
            return heard.stream().filter(entry -> entry.startsWith(symbol + "|"))
                    .map(entry -> entry.substring(symbol.length() + 1)).toList();
        }

        List<String> overlaps() {
            return List.copyOf(overlaps);
        }

        void open() {
            gate.countDown();
        }
    }

    /** The trades each trader got back, and anything that went wrong. */
    private static final class Outcomes {
        private final Queue<Trade> trades = new ConcurrentLinkedQueue<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        List<Trade> trades() {
            return List.copyOf(trades);
        }

        List<String> problems() {
            return List.copyOf(problems);
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }

    private static Thread startTrader(Callable<List<Trade>> submit, Outcomes outcomes) {
        Thread trader = new Thread(() -> {
            try {
                outcomes.trades.addAll(submit.call());
            } catch (Exception e) {
                outcomes.problems.add(e.toString());
            }
        });
        trader.setDaemon(true);
        STARTED.add(trader);
        trader.start();
        return trader;
    }

    /** Fails at once, starting no threads, if traders from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Trader threads from an earlier run are still stuck inside the engine: fix that first");
        }
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private static void awaitFinished(List<Thread> traders) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread trader : traders) {
            trader.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (trader.isAlive()) {
                fail("A trader is still inside the engine two seconds after the race ended: is a lock never released?");
            }
        }
    }
}
