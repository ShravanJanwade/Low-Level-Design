package snakegame.strategy;

import snakegame.model.Meal;

/** Every meal is worth its food's points, nothing more. */
public final class FlatScoring implements ScoringRule {

    @Override
    public int points(Meal meal) {
        return meal.type().points();
    }
}
