package dailygrind.drinks;

/** An extra shot of espresso: 75 cents on top of whatever drink it wraps. */
public final class ExtraShot extends AddOn {
    private static final long PRICE_CENTS = 75;

    public ExtraShot(Drink inner) {
        super(inner);
    }

    @Override
    public long priceCents() {
        return super.priceCents() + PRICE_CENTS;
    }

    @Override
    public String description() {
        return super.description() + ", extra shot";
    }
}
