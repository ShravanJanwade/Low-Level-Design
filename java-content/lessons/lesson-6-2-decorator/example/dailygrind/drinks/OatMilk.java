package dailygrind.drinks;

/** Oat milk: 60 cents on top of whatever drink it wraps. */
public final class OatMilk extends AddOn {
    private static final long PRICE_CENTS = 60;

    public OatMilk(Drink inner) {
        super(inner);
    }

    @Override
    public long priceCents() {
        return super.priceCents() + PRICE_CENTS;
    }

    @Override
    public String description() {
        return super.description() + ", oat milk";
    }
}
