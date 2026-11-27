package dailygrind.orders;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;

/** Takes online orders and prepares each one on a brand-new thread. */
public final class OrderDesk {
    private final Kitchen kitchen;

    public OrderDesk(Kitchen kitchen) {
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
    }

    /** Starts one thread per order, waits for all of them, and returns the tickets in order. */
    public List<String> prepareAll(List<Order> orders) throws InterruptedException {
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
}
