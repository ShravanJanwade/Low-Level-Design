package dailygrind.orders;

/** A new order, waiting for payment. */
public final class Placed implements OrderState {
    @Override
    public String label() {
        return "waiting for payment";
    }

    @Override
    public OrderState pay(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("a payment must be positive");
        }
        return new Paid(cents);
    }

    @Override
    public OrderState cancel() {
        return new Cancelled(0);
    }
}
