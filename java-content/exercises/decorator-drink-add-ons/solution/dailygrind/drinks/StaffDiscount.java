package dailygrind.drinks;

/** Staff pay half of everything inside this layer, rounded down to the cent. */
public final class StaffDiscount extends AddOn {
    private static final long DIVISOR = 2;

    public StaffDiscount(Drink inner) {
        super(inner);
    }

    @Override
    public long priceCents() {
        return super.priceCents() / DIVISOR;
    }

    @Override
    public String description() {
        return super.description() + " (staff)";
    }
}
