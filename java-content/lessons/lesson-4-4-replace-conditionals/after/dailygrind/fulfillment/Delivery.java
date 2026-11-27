package dailygrind.fulfillment;

/** A courier takes the order to the customer, for a flat fee. */
public final class Delivery implements Fulfillment {
    private static final long FEE_CENTS = 300;

    @Override
    public long feeCents(long subtotalCents) {
        return FEE_CENTS;
    }

    @Override
    public int prepMinutes() {
        return 25;
    }

    @Override
    public String label() {
        return "Courier delivery";
    }
}
