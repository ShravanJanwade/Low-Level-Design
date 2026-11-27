package dailygrind.orders;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Builds the café's services and the one pool of four threads they all share. */
public final class Cafe implements AutoCloseable {
    private static final int MAX_JOBS = 4;

    private final ExecutorService workers = Executors.newFixedThreadPool(MAX_JOBS);
    private final OrderDesk desk = new OrderDesk(new Kitchen(), workers);
    private final LoyaltyMailer mailer = new LoyaltyMailer(workers);

    public OrderDesk desk() {
        return desk;
    }

    public LoyaltyMailer mailer() {
        return mailer;
    }

    /** Stops the shared threads once their work is done. */
    @Override
    public void close() {
        workers.shutdown();
    }
}
