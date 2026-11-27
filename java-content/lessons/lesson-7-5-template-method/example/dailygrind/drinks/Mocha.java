package dailygrind.drinks;

import java.util.Optional;

/** A latte with chocolate, topped with whipped cream. */
public final class Mocha extends DrinkRecipe {
    @Override
    protected String brew() {
        return "pull a double shot with chocolate";
    }

    @Override
    protected boolean wantsMilk() {
        return true;
    }

    @Override
    protected Optional<String> topping() {
        return Optional.of("whipped cream");
    }
}
