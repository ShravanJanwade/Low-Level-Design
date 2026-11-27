package dailygrind.menu;

/** Lets the manager add an ingredient to a recipe on the menu. */
public class RecipeEditor {
    public void addIngredient(Recipe recipe, String ingredient) {
        recipe.ingredients().add(ingredient);
    }
}
