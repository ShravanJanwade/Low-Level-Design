package dailygrind.drinks;

/** The café's signature drinks. */
public final class Menu {
    private static final long ESPRESSO_CENTS = 300;

    private Menu() {
    }

    public static Drink vanillaCloud() {
        return new Drink("Espresso", ESPRESSO_CENTS, true, 1, true, false);
    }

    public static Drink doubleVanilla() {
        return new Drink("Espresso", ESPRESSO_CENTS, false, 2, false, false);
    }
}
