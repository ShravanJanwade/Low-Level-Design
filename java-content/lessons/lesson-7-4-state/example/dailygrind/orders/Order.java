package dailygrind.orders;

/** A café order. It hands each request to its current stage and keeps the stage it gets back. */
public final class Order {
    private final int number;
    private OrderState state = new Placed();

    public Order(int number) {
        this.number = number;
    }

    public void pay(long cents) {
        state = state.pay(cents);
    }

    public void bump() {
        state = state.bump();
    }

    public void cancel() {
        state = state.cancel();
    }

    public String statusLine() {
        return "#" + number + " " + state.label();
    }
}
