package dailygrind.menu;

import java.util.List;

/** A drink recipe. Callers read and change its ingredient list directly. */
public class Recipe {
    private final String name;
    private final List<String> ingredients;

    public Recipe(String name, List<String> ingredients) {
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
