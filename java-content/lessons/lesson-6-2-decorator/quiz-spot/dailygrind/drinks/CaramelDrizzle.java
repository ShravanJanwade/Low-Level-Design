package dailygrind.drinks;

/** Caramel drizzle: meant to add 50 cents to any drink. */
public final class CaramelDrizzle implements Drink {
    private static final long PRICE_CENTS = 50;

    private final Espresso inner;

    public CaramelDrizzle(Espresso inner) {
        this.inner = inner;
    }

    @Override
    public long priceCents() {
        return PRICE_CENTS;
    }

    @Override
    public String description() {
        return inner.description() + ", caramel drizzle";
    }
}
