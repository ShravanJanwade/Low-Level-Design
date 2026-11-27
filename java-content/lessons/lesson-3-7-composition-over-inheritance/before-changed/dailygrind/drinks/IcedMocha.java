package dailygrind.drinks;

/** A mocha over ice: the ice rule, copied a third time. */
public class IcedMocha extends Mocha {
    private static final long ICE_CENTS = 80;

    @Override
    public String name() {
        return "iced mocha";
    }

    @Override
    public long priceCents() {
        return super.priceCents() + ICE_CENTS;
    }
}
