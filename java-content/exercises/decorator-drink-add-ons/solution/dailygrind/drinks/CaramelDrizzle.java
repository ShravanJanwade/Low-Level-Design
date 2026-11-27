package dailygrind.drinks;

/** Caramel drizzle: 50 cents on top of whatever drink it wraps. */
public final class CaramelDrizzle extends AddOn {
    private static final long PRICE_CENTS = 50;

    public CaramelDrizzle(Drink inner) {
        super(inner);
    }

    @Override
    public long priceCents() {
        return super.priceCents() + PRICE_CENTS;
    }

    @Override
    public String description() {
        return super.description() + ", caramel drizzle";
    }
}
