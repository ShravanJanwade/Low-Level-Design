package coffeemachine.addon;

import java.util.Map;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/** An extra shot of espresso on top of any drink. */
public final class ExtraShot extends AddOn {
    private static final long PRICE_CENTS = 60;
    private static final int COFFEE_GRAMS = 9;

    public ExtraShot(Drink drink) {
        super(drink);
    }

    @Override
    protected String label() {
        return "extra shot";
    }

    @Override
    protected long extraCents() {
        return PRICE_CENTS;
    }

    @Override
    protected void adjust(Map<Ingredient, Integer> ingredients) {
        ingredients.merge(Ingredient.COFFEE, COFFEE_GRAMS, Integer::sum);
    }
}
