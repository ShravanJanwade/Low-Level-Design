package dailygrind.menu;

import java.util.List;

/** A drink recipe. Callers read and change its ingredient list directly. */
public class Recipe {
    public static final int MAX_INGREDIENTS = 6;

    private final String name;
    private final List<String> ingredients;

    public Recipe(String name, List<String> ingredients) {
        if (ingredients.size() > MAX_INGREDIENTS) {
            throw new IllegalArgumentException("a recipe card fits " + MAX_INGREDIENTS + " ingredients");
        }
        this.name = name;
        this.ingredients = ingredients;
    }

    public String name() {
        return name;
    }

    public List<String> ingredients() {
        return ingredients;
    }
}
