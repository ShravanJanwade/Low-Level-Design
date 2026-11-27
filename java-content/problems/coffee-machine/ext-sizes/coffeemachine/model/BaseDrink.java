package coffeemachine.model;

import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** A plain drink made from a recipe in one size, before any add-ons. */
public final class BaseDrink implements Drink {
    private final Recipe recipe;
    private final Size size;

    public BaseDrink(Recipe recipe, Size size) {
        this.recipe = Objects.requireNonNull(recipe, "recipe");
        this.size = Objects.requireNonNull(size, "size");
    }

    @Override
    public String name() {
        return size.nameOf(recipe.name());
    }

    @Override
    public long priceCents() {
        return recipe.priceCents() + size.extraCents();
    }

    @Override
    public Map<Ingredient, Integer> ingredients() {
        Map<Ingredient, Integer> sized = new EnumMap<>(Ingredient.class);
        recipe.ingredients().forEach((ingredient, amount) -> sized.put(ingredient, size.scale(ingredient, amount)));
        return Collections.unmodifiableMap(sized);
    }
}
