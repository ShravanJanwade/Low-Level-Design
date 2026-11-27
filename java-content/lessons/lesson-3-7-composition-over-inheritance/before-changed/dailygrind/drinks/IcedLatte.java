package dailygrind.drinks;

/** A latte served over ice, which costs extra. */
public class IcedLatte extends Latte {
    private static final long ICE_CENTS = 80;

    @Override
    public String name() {
        return "iced latte";
    }

    @Override
    public long priceCents() {
        return super.priceCents() + ICE_CENTS;
    }
}
