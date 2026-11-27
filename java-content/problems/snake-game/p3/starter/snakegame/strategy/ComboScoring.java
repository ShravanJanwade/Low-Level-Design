package snakegame.strategy;

import snakegame.model.Meal;

/** Wraps another rule and doubles its points for a meal eaten within a few steps of the one before. */
public final class ComboScoring implements ScoringRule {

    public ComboScoring(ScoringRule base, int window) {
        throw new UnsupportedOperationException("Part 3: keep the rule to wrap and a window of at least one step");
    }

    @Override
    public int points(Meal meal) {
        throw new UnsupportedOperationException("Part 3: double the wrapped rule's points inside the window");
    }
}
