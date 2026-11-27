package dailygrind.orders;

/** A café order. Every request switches on the status to decide what happens. */
public final class Order {
    private final int number;
    private OrderStatus status = OrderStatus.PLACED;
    private long paidCents; // only means something after payment

    public Order(int number) {
        this.number = number;
    }

    public void pay(long cents) {
        switch (status) {
            case PLACED -> {
                paidCents = cents;
                status = OrderStatus.PAID;
            }
            default -> throw rejected("pay for");
        }
    }

    public void bump() {
        switch (status) {
            case PAID -> status = OrderStatus.BREWING;
            case BREWING -> status = OrderStatus.READY;
            case READY -> status = OrderStatus.COLLECTED;
            default -> throw rejected("bump");
        }
    }

    public void cancel() {
        switch (status) {
            case PLACED, PAID -> status = OrderStatus.CANCELLED;
            default -> throw rejected("cancel");
        }
    }

    public String statusLine() {
        String text = switch (status) {
            case PLACED -> "waiting for payment";
            case PAID -> "paid, in the queue";
            case BREWING -> "brewing";
            case READY -> "ready for pickup";
            case COLLECTED -> "collected";
            case CANCELLED -> "cancelled, " + paidCents + " cents refunded";
        };
        return "#" + number + " " + text;
    }

    private IllegalStateException rejected(String request) {
        return new IllegalStateException("Cannot " + request + " order " + number + " while it is " + status);
    }
}
