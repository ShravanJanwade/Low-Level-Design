package snakegame.service;

import snakegame.model.Food;
import snakegame.model.GameStatus;

/** Remembers the best final score across every game it listens to. */
public final class HighScores implements GameListener {
    private int best;
    private int gamesPlayed;

    @Override
    public void onMeal(Food food, int score) {
        // Only final scores count toward the table.
    }

    @Override
    public void onGameOver(GameStatus result, int finalScore) {
        gamesPlayed++;
        best = Math.max(best, finalScore);
    }

    public int best() {
        return best;
    }

    public int gamesPlayed() {
        return gamesPlayed;
    }
}
