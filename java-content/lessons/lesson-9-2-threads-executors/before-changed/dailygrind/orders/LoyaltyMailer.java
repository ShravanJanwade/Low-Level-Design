package dailygrind.orders;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.Semaphore;

/** Emails a loyalty stamp for each order, each email on a brand-new thread, once a permit is free. */
public final class LoyaltyMailer {
    private final Semaphore jobs;

    public LoyaltyMailer(Semaphore jobs) {
        this.jobs = Objects.requireNonNull(jobs, "jobs");
    }

    /** Starts one thread per email, waits for all of them, and returns what was sent. */
    public List<String> sendAll(List<Order> orders) throws InterruptedException {
        String[] sent = new String[orders.size()];
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < orders.size(); i++) {
            int slot = i;
            Order order = orders.get(i);
            Thread thread = new Thread(() -> sent[slot] = withPermit(order));
            threads.add(thread);
            thread.start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        return Arrays.asList(sent);
    }

    /** The same permit dance as OrderDesk, written out a second time. */
    private String withPermit(Order order) {
        try {
            jobs.acquire();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        }
        try {
            return "stamp for #" + order.number();
        } finally {
            jobs.release();
        }
    }
}
