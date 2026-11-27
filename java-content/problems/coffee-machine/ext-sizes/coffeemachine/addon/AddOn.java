package coffeemachine.addon;

import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;

/**
 * An add-on wraps another drink and changes it a little. The three final methods are the fixed recipe for
 * every add-on; each subclass fills in its label, its extra price and how it changes the ingredients.
 */
public abstract class AddOn implements Drink {
    private final Drink drink;

    protected AddOn(Drink drink) {
        this.drink = Objects.requireNonNull(drink, "drink");
    }

    @Override
    public final String name() {
        return drink.name() + " + " + label();
    }

    @Override
    public final long priceCents() {
        return drink.priceCents() + extraCents();
    }

    @Override
    public final Map<Ingredient, Integer> ingredients() {
        Map<Ingredient, Integer> changed = new EnumMap<>(Ingredient.class);
        changed.putAll(drink.ingredients());
        adjust(changed);
        return Collections.unmodifiableMap(changed);
    }

    /** The words added to the drink's name, such as "extra shot". */
    protected abstract String label();

    /** What this add-on adds to the price, in cents. */
    protected abstract long extraCents();

    /** Changes a copy of the wrapped drink's ingredients; the wrapped drink itself never changes. */
    protected abstract void adjust(Map<Ingredient, Integer> ingredients);
}
