package coffeemachine.addon;

import java.util.Map;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/** A pump of caramel syrup on top of any drink. */
public final class CaramelSyrup extends AddOn {
    private static final long PRICE_CENTS = 50;
    private static final int CARAMEL_ML = 15;

    public CaramelSyrup(Drink drink) {
        super(drink);
    }

    @Override
    protected String label() {
        return "caramel";
    }

    @Override
    protected long extraCents() {
        return PRICE_CENTS;
    }

    @Override
    protected void adjust(Map<Ingredient, Integer> ingredients) {
        ingredients.merge(Ingredient.CARAMEL, CARAMEL_ML, Integer::sum);
    }
}
