package dailygrind.drinks;

/** A latte with steamed dairy milk. */
public class Latte extends Drink {
    private static final long PRICE_CENTS = 450;

    @Override
    public String name() {
        return "latte";
    }

    @Override
    public long priceCents() {
        return PRICE_CENTS;
    }
}
