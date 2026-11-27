package dailygrind.drinks;

/** A drink on the menu. Each combination of options is its own subclass. */
public abstract class Drink {
    public abstract String name();

    public abstract long priceCents();

    public String label() {
        return name() + " " + priceCents();
    }
}
