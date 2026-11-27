package dailygrind.drinks;

/** A plain latte: another core drink that add-ons can wrap. */
public final class Latte implements Drink {
    private static final long PRICE_CENTS = 450;

    @Override
    public long priceCents() {
        return PRICE_CENTS;
    }

    @Override
    public String description() {
        return "Latte";
    }
}
