package coffeemachine.addon;

import java.util.Map;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/** Oat milk in place of the drink's milk, the same amount. */
public final class OatMilk extends AddOn {
    private static final long PRICE_CENTS = 70;

    public OatMilk(Drink drink) {
        super(drink);
        if (!drink.ingredients().containsKey(Ingredient.MILK)) {
            throw new IllegalArgumentException(drink.name() + " has no milk to swap for oat milk");
        }
    }

    @Override
    protected String label() {
        return "oat milk";
    }

    @Override
    protected long extraCents() {
        return PRICE_CENTS;
    }

    @Override
    protected void adjust(Map<Ingredient, Integer> ingredients) {
        Integer milk = ingredients.remove(Ingredient.MILK);
        ingredients.merge(Ingredient.OAT_MILK, milk, Integer::sum);
    }
}
