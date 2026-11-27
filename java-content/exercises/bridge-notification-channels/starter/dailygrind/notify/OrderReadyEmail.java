package dailygrind.notify;

/** Tells a customer their order is ready, by email. */
public final class OrderReadyEmail implements Notification {
    private final int orderNumber;

    public OrderReadyEmail(int orderNumber) {
        this.orderNumber = orderNumber;
    }

    @Override
    public String send(String recipient) {
        String subject = "Order " + orderNumber + " is ready";
        String body = "Your order " + orderNumber + " is waiting at the counter.";
        return "EMAIL to " + recipient + " | " + subject + " | " + body;
    }
}
