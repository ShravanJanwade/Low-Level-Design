package dailygrind.notify;

/** Tells a customer their order is ready, on any channel. */
public final class OrderReadyNotification extends Notification {
    private final int orderNumber;

    public OrderReadyNotification(Channel channel, int orderNumber) {
        super(channel);
        this.orderNumber = orderNumber;
    }

    @Override
    protected String subject() {
        return "Order " + orderNumber + " is ready";
    }

    @Override
    protected String body() {
        return "Your order " + orderNumber + " is waiting at the counter.";
    }
}
