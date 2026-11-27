package dailygrind.orders;

/** One stage of an order's life. Each stage overrides only the requests it accepts. */
public interface OrderState {
    /** What the counter screen shows for an order in this stage. */
    String label();

    /** Takes a payment and returns the next stage. */
    default OrderState pay(long cents) {
        throw rejected("pay for");
    }

    /** The barista moves the order along and gets the next stage. */
    default OrderState bump() {
        throw rejected("bump");
    }

    /** Cancels the order and returns the next stage. */
    default OrderState cancel() {
        throw rejected("cancel");
    }

    private IllegalStateException rejected(String request) {
        return new IllegalStateException("Cannot " + request + " a " + getClass().getSimpleName() + " order");
    }
}
