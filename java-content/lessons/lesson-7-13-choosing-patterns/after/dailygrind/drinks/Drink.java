package dailygrind.drinks;

/** A drink on the menu. Each drink answers the menu's two questions for itself. */
public interface Drink {
    long priceCents();

    int caffeineMg();
}
