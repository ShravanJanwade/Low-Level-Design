package coffeemachine.model;

import java.util.Map;
import java.util.Objects;

/** A plain drink made from a recipe, before any add-ons. */
public final class BaseDrink implements Drink {
    private final Recipe recipe;

    public BaseDrink(Recipe recipe) {
        this.recipe = Objects.requireNonNull(recipe, "recipe");
    }

    @Override
    public String name() {
        return recipe.name();
    }

    @Override
    public long priceCents() {
        return recipe.priceCents();
    }

    @Override
    public Map<Ingredient, Integer> ingredients() {
        return recipe.ingredients();
    }
}
