package dailygrind.orders;

/** An order the customer has picked up. It accepts no more requests. */
public final class Collected implements OrderState {
    @Override
    public String label() {
        return "collected";
    }
}
