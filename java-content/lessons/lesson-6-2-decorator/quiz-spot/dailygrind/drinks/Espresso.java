package dailygrind.drinks;

/** A plain espresso: the core drink that add-ons wrap. */
public final class Espresso implements Drink {
    private static final long PRICE_CENTS = 300;

    @Override
    public long priceCents() {
        return PRICE_CENTS;
    }

    @Override
    public String description() {
        return "Espresso";
    }
}
