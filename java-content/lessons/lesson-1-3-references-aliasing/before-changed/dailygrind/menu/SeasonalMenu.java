package dailygrind.menu;

import java.util.ArrayList;

/** Builds a seasonal special from a base recipe plus one extra ingredient. */
public class SeasonalMenu {
    public Recipe special(String name, Recipe base, String extra) {
        Recipe special = new Recipe(name, new ArrayList<>(base.ingredients())); // copy, or the base changes too
        if (special.ingredients().size() >= Recipe.MAX_INGREDIENTS) {
            throw new IllegalStateException("a recipe card fits " + Recipe.MAX_INGREDIENTS + " ingredients");
        }
        special.ingredients().add(extra);
        return special;
    }
}
