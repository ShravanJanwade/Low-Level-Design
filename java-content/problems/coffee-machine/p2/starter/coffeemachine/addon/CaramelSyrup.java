package coffeemachine.addon;

import java.util.Map;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/** Part 2: a pump of caramel syrup on top of any drink. */
public final class CaramelSyrup implements Drink {

    public CaramelSyrup(Drink drink) {
        throw new UnsupportedOperationException("Part 2: wrap the drink");
    }

    @Override
    public String name() {
        throw new UnsupportedOperationException("Part 2: the drink's name, then \" + caramel\"");
    }

    @Override
    public long priceCents() {
        throw new UnsupportedOperationException("Part 2: the drink's price plus 50 cents");
    }

    @Override
    public Map<Ingredient, Integer> ingredients() {
        throw new UnsupportedOperationException("Part 2: the drink's ingredients plus 15 ml of CARAMEL");
    }
}
