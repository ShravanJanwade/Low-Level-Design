package snakegame.strategy;

import snakegame.model.Meal;

/** Decides how many points a meal is worth. Leave this file as it is. */
public interface ScoringRule {
    int points(Meal meal);
}
