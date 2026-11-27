package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A drink recipe that owns its ingredient list: it copies on the way in and on the way out. */
public final class Recipe {
    public static final int MAX_INGREDIENTS = 6;

    private final String name;
    private final List<String> ingredients;

    public Recipe(String name, List<String> ingredients) {
        this.name = Objects.requireNonNull(name, "name");
        this.ingredients = new ArrayList<>(ingredients);
        if (this.ingredients.size() > MAX_INGREDIENTS) {
            throw new IllegalArgumentException("a recipe card fits " + MAX_INGREDIENTS + " ingredients");
        }
    }

    public String name() {
        return name;
    }

    public List<String> ingredients() {
        return List.copyOf(ingredients);
    }

    public void addIngredient(String ingredient) {
        Objects.requireNonNull(ingredient, "ingredient");
        if (ingredients.size() >= MAX_INGREDIENTS) {
            throw new IllegalStateException("a recipe card fits " + MAX_INGREDIENTS + " ingredients");
        }
        ingredients.add(ingredient);
    }
}
