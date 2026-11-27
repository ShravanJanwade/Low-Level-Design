package dailygrind.drinks;

/** The café's named house drinks, ready to ring up. */
public final class HouseDrinks {
    private HouseDrinks() {}

    public static DrinkOrder vanillaOatLatte() {
        return new DrinkOrder("Latte", Size.LARGE, Milk.OAT, 2, "vanilla");
    }

    public static DrinkOrder decafHazelnutMocha() {
        return new DrinkOrder("Mocha", Size.MEDIUM, Milk.WHOLE, 1, "hazelnut", false, true);
    }
}
