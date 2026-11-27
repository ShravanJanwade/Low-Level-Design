package matchingengine.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalLong;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import matchingengine.model.Order;
import matchingengine.model.Side;
import matchingengine.model.Trade;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("MatchingEngine, several traders at once, hidden cases")
class ConcurrentSubmitHiddenTest {
    private static final int TRADERS = 8;
    private static final int ORDERS_EACH = 150;
    private static final long LOW = 100;
    private static final long HIGH = 104;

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
    @DisplayName("eight traders send crossing orders at once: every trade is applied once and the book never crosses")
    void eightTraders() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Queue<Trade> heard = new ConcurrentLinkedQueue<>();
        engine = new MatchingEngine((symbol, trade) -> heard.add(trade));
        CountDownLatch start = new CountDownLatch(1);
        Queue<Order> sent = new ConcurrentLinkedQueue<>();
        Queue<Trade> returned = new ConcurrentLinkedQueue<>();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> traders = new ArrayList<>();
        for (int t = 0; t < TRADERS; t++) {
            int trader = t;
            traders.add(startTrader(() -> {
                start.await();
                for (int i = 0; i < ORDERS_EACH; i++) {
                    Side side = (trader + i) % 2 == 0 ? Side.BUY : Side.SELL;
                    long price = LOW + (trader * 7 + i * 3) % (HIGH - LOW + 1);
                    Order order = Order.limit("T" + trader + "-" + i, side, price, 1 + i % 3);
                    sent.add(order);
                    returned.addAll(engine.submit("ACME", order));
                }
            }, problems));
        }
        start.countDown();
        awaitFinished(traders);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(sorted(returned), sorted(heard), "every trade should reach the listener exactly once");
        assertNoOrderOverfilled(sent, returned);
        assertNothingLost(sent, returned);
        OptionalLong bid = engine.bestBid("ACME");
        OptionalLong ask = engine.bestAsk("ACME");
        if (bid.isPresent() && ask.isPresent()) {
            assertTrue(bid.getAsLong() < ask.getAsLong(), "the book crossed: bid " + bid + ", ask " + ask);
        }
    }

    private static void assertNoOrderOverfilled(Queue<Order> sent, Queue<Trade> trades) {
        Map<String, Long> filled = new HashMap<>();
        for (Trade trade : trades) {
            filled.merge(trade.buyOrderId(), trade.quantity(), Long::sum);
            filled.merge(trade.sellOrderId(), trade.quantity(), Long::sum);
        }
        for (Order order : sent) {
            long fills = filled.getOrDefault(order.id(), 0L);
            assertTrue(fills <= order.quantity(), order.id() + " filled " + fills + " of " + order.quantity());
        }
    }

    /** Every share bought or sold either traded or still rests in the book. */
    private void assertNothingLost(Queue<Order> sent, Queue<Trade> trades) {
        long traded = trades.stream().mapToLong(Trade::quantity).sum();
        long bought = sent.stream().filter(o -> o.side() == Side.BUY).mapToLong(Order::quantity).sum();
        long sold = sent.stream().filter(o -> o.side() == Side.SELL).mapToLong(Order::quantity).sum();
        assertEquals(bought, traded + resting(Side.BUY), "buy quantity went missing");
        assertEquals(sold, traded + resting(Side.SELL), "sell quantity went missing");
    }

    private long resting(Side side) {
        long total = 0;
        for (long price = LOW; price <= HIGH; price++) {
            total += engine.quantityAt("ACME", side, price);
        }
        return total;
    }

    private static List<String> sorted(Queue<Trade> trades) {
        return trades.stream().map(Trade::toString).sorted().toList();
    }

    /** A trader's work; anything it throws is recorded as a problem. */
    private interface Work {
        void run() throws Exception;
    }

    private static Thread startTrader(Work work, Queue<String> problems) {
        Thread trader = new Thread(() -> {
            try {
                work.run();
            } catch (Exception e) {
                problems.add(e.toString());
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

    private static void awaitFinished(List<Thread> traders) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        for (Thread trader : traders) {
            trader.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            if (trader.isAlive()) {
                fail("A trader is still inside the engine five seconds after the start: is a lock never released?");
            }
        }
    }
}
