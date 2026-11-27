package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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
import snakegame.model.Meal;
import snakegame.model.Position;
import snakegame.strategy.ComboScoring;
import snakegame.strategy.FlatScoring;
import snakegame.strategy.FoodSource;
import snakegame.strategy.ScoringRule;
import snakegame.strategy.SolidEdges;

@DisplayName("SnakeGame, part 3, hidden cases")
class ScoringHiddenTest {
    private static final Grid SIX_BY_FOUR = new Grid(6, 4);

    @Test
    @DisplayName("while the snake is still growing, the cell its tail is on is not free")
    void growingTailBlocks() {
        SnakeGame game = game(new FlatScoring(), meal(1, 0, FoodType.FEAST), meal(1, 1, FoodType.FEAST));
        game.step();
        game.turn(Direction.DOWN);
        game.step();
        game.turn(Direction.LEFT);
        game.step();

        game.turn(Direction.UP);
        game.step();

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(new Position(0, 1), game.head());
    }

    @Test
    @DisplayName("the first meal counts its steps from the start of the game")
    void firstMealCountsFromTheStart() {
        SnakeGame quick = game(new ComboScoring(new FlatScoring(), 1), meal(1, 0, FoodType.APPLE));
        quick.step();
        assertEquals(20, quick.score());

        SnakeGame slow = game(new ComboScoring(new FlatScoring(), 1), meal(2, 0, FoodType.APPLE));
        slow.step();
        slow.step();
        assertEquals(10, slow.score());
    }

    @Test
    @DisplayName("a meal exactly at the edge of the window still counts as a combo")
    void edgeOfTheWindow() {
        ComboScoring combo = new ComboScoring(new FlatScoring(), 3);

        assertEquals(20, combo.points(new Meal(FoodType.APPLE, 3)));
        assertEquals(10, combo.points(new Meal(FoodType.APPLE, 4)));
    }

    @Test
    @DisplayName("ComboScoring doubles whatever rule it wraps")
    void comboWrapsAnyRule() {
        ScoringRule seven = meal -> 7;

        assertEquals(14, new ComboScoring(seven, 5).points(new Meal(FoodType.FEAST, 2)));
    }

    @Test
    @DisplayName("FlatScoring gives each kind of food its own points")
    void flatScoring() {
        FlatScoring flat = new FlatScoring();

        assertEquals(10, flat.points(new Meal(FoodType.APPLE, 9)));
        assertEquals(50, flat.points(new Meal(FoodType.GOLDEN_APPLE, 1)));
        assertEquals(20, flat.points(new Meal(FoodType.FEAST, 4)));
    }

    @Test
    @DisplayName("a combo window shorter than one step is rejected")
    void badWindow() {
        assertThrows(IllegalArgumentException.class, () -> new ComboScoring(new FlatScoring(), 0));
        assertThrows(NullPointerException.class, () -> new ComboScoring(null, 3));
    }

    @Test
    @DisplayName("a new game has no points, and a game needs a scoring rule")
    void startsAtZero() {
        assertEquals(0, game(new FlatScoring()).score());
        assertThrows(NullPointerException.class, () -> game(null));
    }

    private static SnakeGame game(ScoringRule scoring, Food... meals) {
        return new SnakeGame(SIX_BY_FOUR, new Position(0, 0), new SolidEdges(), serve(meals), scoring);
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
