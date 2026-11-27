package dailygrind.drinks;

/** A double shot with steamed milk. */
public final class Latte extends DrinkRecipe {
    @Override
    protected String brew() {
        return "pull a double shot";
    }

    @Override
    protected boolean wantsMilk() {
        return true;
    }
}
