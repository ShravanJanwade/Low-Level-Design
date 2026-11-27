package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Future;

/** Emails a loyalty stamp for each order, on whatever pool of threads it is given. */
public final class LoyaltyMailer {
    private final ExecutorService workers;

    public LoyaltyMailer(ExecutorService workers) {
        this.workers = Objects.requireNonNull(workers, "workers");
    }

    /** Submits one email per order, then waits for them, in order. */
    public List<String> sendAll(List<Order> orders)
            throws InterruptedException, ExecutionException {
        List<Future<String>> emails = new ArrayList<>();
        for (Order order : orders) {
            emails.add(workers.submit(() -> "stamp for #" + order.number()));
        }
        List<String> sent = new ArrayList<>();
        for (Future<String> email : emails) {
            sent.add(email.get());
        }
        return sent;
    }
}
