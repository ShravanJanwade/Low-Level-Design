package dailygrind.drinks;

/** An oat latte over ice. A class has one parent, so the ice rule is copied here from IcedLatte. */
public class IcedOatLatte extends OatLatte {
    private static final long ICE_CENTS = 30;

    @Override
    public String name() {
        return "iced oat latte";
    }

    @Override
    public long priceCents() {
        return super.priceCents() + ICE_CENTS;
    }
}
