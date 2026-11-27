package dailygrind.menu;

import java.util.List;

/** A drink recipe: its name and the ingredients a barista adds, in order. */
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

    public void addIngredient(String ingredient) {
        ingredients.add(ingredient);
    }

    @Override
    public String toString() {
        return name + " " + ingredients;
    }
}
