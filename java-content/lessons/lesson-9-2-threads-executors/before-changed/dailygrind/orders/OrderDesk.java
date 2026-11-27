package dailygrind.orders;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.Semaphore;

/** Takes online orders and prepares each one on a brand-new thread, once a job permit is free. */
public final class OrderDesk {
    private final Kitchen kitchen;
    private final Semaphore jobs;

    public OrderDesk(Kitchen kitchen, Semaphore jobs) {
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        this.jobs = Objects.requireNonNull(jobs, "jobs");
    }

    /** Starts one thread per order, waits for all of them, and returns the tickets in order. */
    public List<String> prepareAll(List<Order> orders) throws InterruptedException {
        String[] tickets = new String[orders.size()];
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < orders.size(); i++) {
            int slot = i;
            Order order = orders.get(i);
            Thread thread = new Thread(() -> tickets[slot] = withPermit(order));
            threads.add(thread);
            thread.start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        return Arrays.asList(tickets);
    }

    /** Every thread still starts at once; it just waits here for one of the shared permits. */
    private String withPermit(Order order) {
        try {
            jobs.acquire();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        }
        try {
            return kitchen.prepare(order);
        } finally {
            jobs.release();
        }
    }
}
