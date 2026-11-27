package dailygrind.fulfillment;

/** The customer collects the order at the counter, for no fee. */
public final class CounterPickup implements Fulfillment {
    @Override
    public long feeCents(long subtotalCents) {
        return 0;
    }

    @Override
    public int prepMinutes() {
        return 5;
    }

    @Override
    public String label() {
        return "Counter pickup";
    }
}
