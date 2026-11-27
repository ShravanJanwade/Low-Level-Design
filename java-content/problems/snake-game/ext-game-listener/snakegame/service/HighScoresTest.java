package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.GameStatus;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.strategy.FlatScoring;
import snakegame.strategy.SolidEdges;

@DisplayName("Game listeners")
class HighScoresTest {

    @Test
    @DisplayName("a listener hears every meal and the end of the game, once")
    void listenerHearsEvents() {
        List<String> heard = new ArrayList<>();
        SnakeGame game = appleAhead();
        game.addListener(new GameListener() {
            @Override
            public void onMeal(Food food, int score) {
                heard.add("meal " + score);
            }

            @Override
            public void onGameOver(GameStatus result, int finalScore) {
                heard.add(result + " " + finalScore);
            }
        });

        game.step();
        game.turn(Direction.UP);
        game.step();

        assertEquals(List.of("meal 10", "CRASHED 10"), heard);
    }

    @Test
    @DisplayName("HighScores keeps the best final score across games")
    void bestScore() {
        HighScores scores = new HighScores();
        SnakeGame scored = appleAhead();
        scored.addListener(scores);
        scored.step();
        scored.turn(Direction.UP);
        scored.step();
        SnakeGame empty = appleAhead();
        empty.addListener(scores);
        empty.turn(Direction.UP);
        empty.step();

        assertEquals(10, scores.best());
        assertEquals(2, scores.gamesPlayed());
    }

    /** A walled game with an apple right in front of the snake, which starts on the top row. */
    private static SnakeGame appleAhead() {
        return new SnakeGame(new Grid(5, 3), new Position(0, 0), new SolidEdges(),
                free -> free.contains(new Position(1, 0))
                        ? new Food(new Position(1, 0), FoodType.APPLE)
                        : new Food(free.get(free.size() - 1), FoodType.APPLE),
                new FlatScoring());
    }
}
