package dailygrind.orders;

/** A finished drink waiting on the counter. */
public final class Ready implements OrderState {
    @Override
    public String label() {
        return "ready for pickup";
    }

    @Override
    public OrderState bump() {
        return new Collected();
    }
}
