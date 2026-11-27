package dailygrind.drinks;

/** A mocha: espresso, chocolate and steamed milk. */
public class Mocha extends Drink {
    private static final long PRICE_CENTS = 500;

    @Override
    public String name() {
        return "mocha";
    }

    @Override
    public long priceCents() {
        return PRICE_CENTS;
    }
}
