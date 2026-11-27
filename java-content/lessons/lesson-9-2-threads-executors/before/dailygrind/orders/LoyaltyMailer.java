package dailygrind.orders;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Emails a loyalty stamp for each order, each email on a brand-new thread. */
public final class LoyaltyMailer {
    /** Starts one thread per email, waits for all of them, and returns what was sent. */
    public List<String> sendAll(List<Order> orders) throws InterruptedException {
        String[] sent = new String[orders.size()];
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < orders.size(); i++) {
            int slot = i;
            Order order = orders.get(i);
            Thread thread = new Thread(() -> sent[slot] = "stamp for #" + order.number());
            threads.add(thread);
            thread.start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        return Arrays.asList(sent);
    }
}
