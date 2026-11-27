package dailygrind.notify;

/** Tells a customer their order is ready, by text message. */
public final class OrderReadySms implements Notification {
    private static final int MAX_LENGTH = 60;

    private final int orderNumber;

    public OrderReadySms(int orderNumber) {
        this.orderNumber = orderNumber;
    }

    @Override
    public String send(String recipient) {
        String body = "Your order " + orderNumber + " is waiting at the counter.";
        if (body.length() > MAX_LENGTH) {
            body = body.substring(0, MAX_LENGTH - 3) + "...";
        }
        return "SMS to " + recipient + ": " + body;
    }
}
