package dailygrind.drinks;

/** A latte made with oat milk, which costs extra. */
public class OatLatte extends Latte {
    private static final long OAT_CENTS = 50;

    @Override
    public String name() {
        return "oat latte";
    }

    @Override
    public long priceCents() {
        return super.priceCents() + OAT_CENTS;
    }
}
