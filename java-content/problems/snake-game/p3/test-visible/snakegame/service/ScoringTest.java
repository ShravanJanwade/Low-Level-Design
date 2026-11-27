package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.GameStatus;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.strategy.ComboScoring;
import snakegame.strategy.FlatScoring;
import snakegame.strategy.FoodSource;
import snakegame.strategy.ScoringRule;
import snakegame.strategy.SolidEdges;

@DisplayName("SnakeGame, part 3: food types and scoring")
class ScoringTest {
    private static final Grid EIGHT_BY_FOUR = new Grid(8, 4);

    @Test
    @DisplayName("an apple is worth 10 points under flat scoring")
    void appleScores() {
        SnakeGame game = game(new FlatScoring(), meal(1, 0, FoodType.APPLE));

        game.step();

        assertEquals(10, game.score());
    }

    @Test
    @DisplayName("a golden apple is worth 50 points and grows the snake by one")
    void goldenApple() {
        SnakeGame game = game(new FlatScoring(), meal(1, 0, FoodType.GOLDEN_APPLE));

        game.step();

        assertEquals(50, game.score());
        assertEquals(2, game.length());
    }

    @Test
    @DisplayName("a feast grows the snake by three, one cell on each of three steps")
    void feastGrowsOverThreeSteps() {
        SnakeGame game = game(new FlatScoring(), meal(1, 0, FoodType.FEAST));

        game.step();
        assertEquals(2, game.length());
        game.step();
        assertEquals(3, game.length());
        game.step();
        assertEquals(4, game.length());
        game.step();
        assertEquals(4, game.length());
    }

    @Test
    @DisplayName("combo scoring doubles a meal eaten within the window")
    void comboDoubles() {
        SnakeGame game = game(new ComboScoring(new FlatScoring(), 3), meal(1, 0, FoodType.APPLE), meal(3, 0, FoodType.APPLE));

        game.step();
        game.step();
        game.step();

        assertEquals(40, game.score());
    }

    @Test
    @DisplayName("a meal outside the combo window scores its plain points")
    void outsideTheWindow() {
        SnakeGame game = game(new ComboScoring(new FlatScoring(), 2), meal(3, 0, FoodType.APPLE));

        game.step();
        game.step();
        game.step();

        assertEquals(10, game.score());
    }

    @Test
    @DisplayName("the score adds up meal by meal and is kept after a crash")
    void scoreAddsUp() {
        SnakeGame game = game(new FlatScoring(),
                meal(1, 0, FoodType.APPLE), meal(2, 0, FoodType.GOLDEN_APPLE), meal(3, 0, FoodType.FEAST));
        game.step();
        game.step();
        game.step();

        game.turn(Direction.UP);
        game.step();

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(80, game.score());
    }

    private static SnakeGame game(ScoringRule scoring, Food... meals) {
        return new SnakeGame(EIGHT_BY_FOUR, new Position(0, 0), new SolidEdges(), serve(meals), scoring);
    }

    private static Food meal(int x, int y, FoodType type) {
        return new Food(new Position(x, y), type);
    }

    /** Serves these foods in order, then apples on the last free cell, out of the snake's way. */
    private static FoodSource serve(Food... foods) {
        Deque<Food> script = new ArrayDeque<>(List.of(foods));
        return free -> script.isEmpty() ? new Food(free.get(free.size() - 1), FoodType.APPLE) : script.poll();
    }
}
