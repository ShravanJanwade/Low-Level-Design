package coffeemachine.addon;

import java.util.Map;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/** Part 2: an extra shot of espresso on top of any drink. */
public final class ExtraShot implements Drink {

    public ExtraShot(Drink drink) {
        throw new UnsupportedOperationException("Part 2: wrap the drink");
    }

    @Override
    public String name() {
        throw new UnsupportedOperationException("Part 2: the drink's name, then \" + extra shot\"");
    }

    @Override
    public long priceCents() {
        throw new UnsupportedOperationException("Part 2: the drink's price plus 60 cents");
    }

    @Override
    public Map<Ingredient, Integer> ingredients() {
        throw new UnsupportedOperationException("Part 2: the drink's ingredients plus 9 g of COFFEE");
    }
}
