package snakegame.strategy;

import java.util.Objects;
import snakegame.model.Meal;

/** Wraps another rule and doubles its points for a meal eaten within a few steps of the one before. */
public final class ComboScoring implements ScoringRule {
    private static final int MULTIPLIER = 2;

    private final ScoringRule base;
    private final int window;

    public ComboScoring(ScoringRule base, int window) {
        this.base = Objects.requireNonNull(base, "base");
        if (window < 1) {
            throw new IllegalArgumentException("A combo window is at least one step, got " + window);
        }
        this.window = window;
    }

    @Override
    public int points(Meal meal) {
        int points = base.points(meal);
        return meal.stepsSinceLastMeal() <= window ? points * MULTIPLIER : points;
    }
}
