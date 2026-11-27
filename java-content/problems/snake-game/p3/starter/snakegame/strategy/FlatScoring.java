package snakegame.strategy;

import snakegame.model.Meal;

/** Every meal is worth its food's points, nothing more. */
public final class FlatScoring implements ScoringRule {

    @Override
    public int points(Meal meal) {
        throw new UnsupportedOperationException("Part 3: the points of the food that was eaten");
    }
}
