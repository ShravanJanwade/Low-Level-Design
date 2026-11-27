package snakegame.service;

import snakegame.model.Food;
import snakegame.model.GameStatus;

/** Hears what happens in a game, such as a screen that redraws the score or a high-score table. */
public interface GameListener {
    /** Called after each meal, with the score that now includes it. */
    void onMeal(Food food, int score);

    /** Called once, when the game crashes or is won. */
    void onGameOver(GameStatus result, int finalScore);
}
