package dailygrind.menu;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;

/** The same Recipe for Java 8 and 9, before List.copyOf existed. */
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
        return Collections.unmodifiableList(new ArrayList<>(ingredients));
    }

    public void addIngredient(String ingredient) {
        ingredients.add(Objects.requireNonNull(ingredient, "ingredient"));
    }
}
