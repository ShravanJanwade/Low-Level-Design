package dailygrind.online;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

/** Prepares online orders on a fixed team of barista threads, created once and reused. */
public final class OrderProcessor {
    private static final long FINISH_SECONDS = 5;

    private final Kitchen kitchen;
    private final ExecutorService pool;

    public OrderProcessor(Kitchen kitchen, int baristas) {
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        if (baristas < 1) {
            throw new IllegalArgumentException("Need at least one barista, not " + baristas);
        }
        this.pool = Executors.newFixedThreadPool(baristas);
    }

    /** Prepares every order, at most one per barista at a time, and returns the results in order. */
    public List<String> processAll(List<Order> orders) throws InterruptedException {
        List<Future<String>> tickets = new ArrayList<>();
        for (Order order : orders) {
            tickets.add(pool.submit(() -> kitchen.prepare(order)));
        }
        List<String> results = new ArrayList<>();
        for (int i = 0; i < orders.size(); i++) {
            results.add(resultOf(orders.get(i), tickets.get(i)));
        }
        return results;
    }

    /** Lets the baristas finish, then stops their threads; later batches are rejected. */
    public void shutdown() throws InterruptedException {
        pool.shutdown();
        if (!pool.awaitTermination(FINISH_SECONDS, TimeUnit.SECONDS)) {
            pool.shutdownNow();
        }
    }

    private static String resultOf(Order order, Future<String> ticket) throws InterruptedException {
        try {
            return ticket.get();
        } catch (ExecutionException e) {
            return "#" + order.number() + " failed: " + e.getCause().getMessage();
        }
    }
}
