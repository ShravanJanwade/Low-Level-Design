package dailygrind.online;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/** Prepares online orders, one new thread per order. Rebuild it on a fixed pool of baristas. */
public final class OrderProcessor {
    private final Kitchen kitchen;
    private final int baristas;

    public OrderProcessor(Kitchen kitchen, int baristas) {
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        this.baristas = baristas;
    }

    /** Starts a thread per order, waits for them all, and returns the tickets in order. */
    public List<String> processAll(List<Order> orders) throws InterruptedException {
        String[] tickets = new String[orders.size()];
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < orders.size(); i++) {
            int slot = i;
            Order order = orders.get(i);
            Thread thread = new Thread(() -> tickets[slot] = kitchen.prepare(order));
            threads.add(thread);
            thread.start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        return Arrays.asList(tickets);
    }

    /** Nothing to stop yet: each order's thread ended with its order. */
    public void shutdown() throws InterruptedException {
        // Stop the baristas here once there is a pool of them.
    }
}
