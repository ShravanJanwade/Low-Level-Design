package dailygrind.drinks;

/** Espresso and hot water. It fills in brew and keeps both hooks' defaults. */
public final class Americano extends DrinkRecipe {
    @Override
    protected String brew() {
        return "pull a shot, add hot water";
    }
}
