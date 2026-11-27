package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A drink recipe that owns its ingredient list: it copies on the way in and on the way out. */
public final class Recipe {
    private final String name;
    private final List<String> ingredients;

    public Recipe(String name, List<String> ingredients) {
        this.name = Objects.requireNonNull(name, "name");
        this.ingredients = new ArrayList<>(ingredients);
    }

    public String name() {
        return name;
    }

    public List<String> ingredients() {
        return List.copyOf(ingredients);
    }

    public void addIngredient(String ingredient) {
        ingredients.add(Objects.requireNonNull(ingredient, "ingredient"));
    }

    @Override
    public String toString() {
        return name + " " + ingredients;
    }
}
