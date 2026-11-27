package dailygrind.drinks;

/** The café's named house drinks, ready to ring up. */
public final class HouseDrinks {
    private HouseDrinks() {}

    public static DrinkOrder vanillaOatLatte() {
        return DrinkOrder.builder("Latte")
                .size(Size.LARGE)
                .milk(Milk.OAT)
                .shots(2)
                .syrup("vanilla")
                .build();
    }

    public static DrinkOrder decafHazelnutMocha() {
        return DrinkOrder.builder("Mocha").syrup("hazelnut").decaf().build();
    }
}
