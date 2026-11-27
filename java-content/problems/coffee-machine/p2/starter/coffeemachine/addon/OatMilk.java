package coffeemachine.addon;

import java.util.Map;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/** Part 2: oat milk in place of the drink's milk. */
public final class OatMilk implements Drink {

    public OatMilk(Drink drink) {
        throw new UnsupportedOperationException("Part 2: wrap the drink; refuse one that has no milk");
    }

    @Override
    public String name() {
        throw new UnsupportedOperationException("Part 2: the drink's name, then \" + oat milk\"");
    }

    @Override
    public long priceCents() {
        throw new UnsupportedOperationException("Part 2: the drink's price plus 70 cents");
    }

    @Override
    public Map<Ingredient, Integer> ingredients() {
        throw new UnsupportedOperationException("Part 2: the drink's ingredients, with every MILK swapped for OAT_MILK");
    }
}
