package dailygrind.drinks;

/** Whipped cream: 40 cents on top of whatever drink it wraps. */
public final class WhippedCream extends AddOn {
    private static final long PRICE_CENTS = 40;

    public WhippedCream(Drink inner) {
        super(inner);
    }

    @Override
    public long priceCents() {
        return super.priceCents() + PRICE_CENTS;
    }

    @Override
    public String description() {
        return super.description() + ", whipped cream";
    }
}
