package dailygrind.orders;

import java.util.concurrent.Semaphore;

/** Builds the café's order desk and loyalty mailer, which share four job permits. */
public final class Cafe {
    private static final int MAX_JOBS = 4;

    private final Semaphore jobs = new Semaphore(MAX_JOBS);
    private final OrderDesk desk = new OrderDesk(new Kitchen(), jobs);
    private final LoyaltyMailer mailer = new LoyaltyMailer(jobs);

    public OrderDesk desk() {
        return desk;
    }

    public LoyaltyMailer mailer() {
        return mailer;
    }
}
