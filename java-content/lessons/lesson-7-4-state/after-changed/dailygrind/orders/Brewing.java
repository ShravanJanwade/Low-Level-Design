package dailygrind.orders;

/** A drink the barista is making. It can no longer be cancelled. */
public final class Brewing implements OrderState {
    @Override
    public String label() {
        return "brewing";
    }

    @Override
    public OrderState bump() {
        return new Ready();
    }
}
