package dailygrind.drinks;

/** Knows the caffeine in every drink, in milligrams. */
public final class CaffeineVisitor implements DrinkVisitor<Integer> {
    @Override
    public Integer visit(Latte latte) {
        return 130;
    }

    @Override
    public Integer visit(Tea tea) {
        return 40;
    }

    @Override
    public Integer visit(ColdBrew coldBrew) {
        return 200;
    }
}
