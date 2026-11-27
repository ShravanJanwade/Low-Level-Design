package dailygrind.fulfillment;

/** A barista carries the order out to the customer's car, for a small fee. */
public final class Curbside implements Fulfillment {
    private static final long FEE_CENTS = 100;

    @Override
    public long feeCents(long subtotalCents) {
        return FEE_CENTS;
    }

    @Override
    public int prepMinutes() {
        return 10;
    }

    @Override
    public String label() {
        return "Curbside";
    }
}
