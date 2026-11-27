package dailygrind.menu;

/** Builds a seasonal special from a base recipe plus one extra ingredient. */
public class SeasonalMenu {
    public Recipe special(String name, Recipe base, String extra) {
        Recipe special = new Recipe(name, base.ingredients());
        special.addIngredient(extra);
        return special;
    }
}
