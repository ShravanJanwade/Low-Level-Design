package dailygrind.drinks;

/** One question about drinks, with a visit method for every drink on the menu. */
public interface DrinkVisitor<R> {
    R visit(Latte latte);

    R visit(Tea tea);

    R visit(ColdBrew coldBrew);
}
