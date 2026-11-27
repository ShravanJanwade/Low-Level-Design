package dailygrind.drinks;

/** A sealed Drink: only the classes it permits may extend it. */
public sealed class Drink permits Espresso, Latte {
    private final String name;

    public Drink(String name) {
        this.name = name;
    }

    public final String name() {
        return name;
    }

    public String steps() {
        return "pour and serve";
    }
}
