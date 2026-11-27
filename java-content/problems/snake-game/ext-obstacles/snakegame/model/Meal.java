package snakegame.model;

import java.util.Objects;

/**
 * One meal, as a scoring rule sees it: what was eaten, and how many steps it took since the
 * previous meal, or since the start for the first one. Leave this file as it is.
 */
public record Meal(FoodType type, int stepsSinceLastMeal) {
    public Meal {
        Objects.requireNonNull(type, "type");
        if (stepsSinceLastMeal < 1) {
            throw new IllegalArgumentException("A meal takes at least one step, got " + stepsSinceLastMeal);
        }
    }
}
