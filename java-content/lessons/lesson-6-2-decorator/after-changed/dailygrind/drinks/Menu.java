package dailygrind.drinks;

/** The café's signature drinks, each built by wrapping an espresso. */
public final class Menu {
    private Menu() {
    }

    public static Drink vanillaCloud() {
        return new WhippedCream(new VanillaSyrup(new OatMilk(new Espresso())));
    }

    public static Drink doubleVanilla() {
        return new VanillaSyrup(new VanillaSyrup(new Espresso()));
    }
}
