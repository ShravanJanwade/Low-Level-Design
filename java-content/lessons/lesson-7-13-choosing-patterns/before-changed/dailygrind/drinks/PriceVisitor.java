package dailygrind.drinks;

/** Knows the price of every drink, in cents. */
public final class PriceVisitor implements DrinkVisitor<Long> {
    @Override
    public Long visit(Latte latte) {
        return 450L;
    }

    @Override
    public Long visit(Tea tea) {
        return 300L;
    }

    @Override
    public Long visit(ColdBrew coldBrew) {
        return 425L;
    }
}
