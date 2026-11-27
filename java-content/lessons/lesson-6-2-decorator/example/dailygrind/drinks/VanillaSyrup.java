package dailygrind.drinks;

/** One pump of vanilla syrup: 50 cents on top of whatever drink it wraps. */
public final class VanillaSyrup extends AddOn {
    private static final long PRICE_CENTS = 50;

    public VanillaSyrup(Drink inner) {
        super(inner);
    }

    @Override
    public long priceCents() {
        return super.priceCents() + PRICE_CENTS;
    }

    @Override
    public String description() {
        return super.description() + ", vanilla syrup";
    }
}
