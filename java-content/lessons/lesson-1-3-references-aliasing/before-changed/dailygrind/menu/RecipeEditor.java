package dailygrind.menu;

/** Lets the manager add an ingredient to a recipe on the menu. */
public class RecipeEditor {
    public void addIngredient(Recipe recipe, String ingredient) {
        if (recipe.ingredients().size() >= Recipe.MAX_INGREDIENTS) {
            throw new IllegalStateException("a recipe card fits " + Recipe.MAX_INGREDIENTS + " ingredients");
        }
        recipe.ingredients().add(ingredient);
    }
}
