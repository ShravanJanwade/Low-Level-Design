package dailygrind.orders;

/** Builds the café's order desk and loyalty mailer. */
public final class Cafe {
    private final OrderDesk desk = new OrderDesk(new Kitchen());
    private final LoyaltyMailer mailer = new LoyaltyMailer();

    public OrderDesk desk() {
        return desk;
    }

    public LoyaltyMailer mailer() {
        return mailer;
    }
}
