package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.strategy.EdgeRule;
import snakegame.strategy.FlatScoring;
import snakegame.strategy.FoodSource;
import snakegame.strategy.RandomFoodSource;
import snakegame.strategy.WrapAroundEdges;

@DisplayName("SnakeGame, part 1 rules, hidden cases")
class SnakeGameHiddenTest {
    private static final FlatScoring FLAT = new FlatScoring();
    private static final Grid FIVE_BY_FIVE = new Grid(5, 5);
    private static final EdgeRule WRAP = new WrapAroundEdges();

    @Test
    @DisplayName("two quick turns between steps cannot reverse the snake")
    void quickDoubleTurn() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(4, 4)), FLAT);

        game.turn(Direction.UP);
        game.turn(Direction.LEFT);
        game.step();

        assertEquals(Direction.UP, game.heading());
        assertEquals(at(2, 1), game.head());
    }

    @Test
    @DisplayName("the snake wraps around the left and bottom edges too")
    void wrapsLeftAndDown() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(0, 4), WRAP, foodAt(at(2, 2)), FLAT);
        game.turn(Direction.DOWN);
        game.step();
        assertEquals(at(0, 0), game.head());

        game.turn(Direction.LEFT);
        game.step();

        assertEquals(at(4, 0), game.head());
    }

    @Test
    @DisplayName("when the snake covers every cell, no food is left")
    void noFoodOnAFullGrid() {
        SnakeGame game = new SnakeGame(new Grid(3, 1), at(0, 0), WRAP, foodAt(at(1, 0), at(2, 0)), FLAT);

        game.step();
        game.step();

        assertEquals(3, game.length());
        assertTrue(game.food().isEmpty());
    }

    @Test
    @DisplayName("a food source that picks a taken cell is refused with IllegalStateException")
    void foodOnTheSnakeIsRefused() {
        FoodSource careless = free -> new Food(at(2, 2), FoodType.APPLE);

        assertThrows(IllegalStateException.class, () -> new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, careless, FLAT));
    }

    @Test
    @DisplayName("RandomFoodSource picks the free cell its seeded Random chooses")
    void randomFoodSource() {
        List<Position> free = new Grid(4, 3).cells();

        Food food = new RandomFoodSource(new Random(7)).place(free);

        assertEquals(new Food(free.get(new Random(7).nextInt(free.size())), FoodType.APPLE), food);
    }

    @Test
    @DisplayName("two food sources with the same seed place food in the same cells, again and again")
    void sameSeedSameFood() {
        List<Position> free = new Grid(6, 6).cells();
        FoodSource first = new RandomFoodSource(new Random(11));
        FoodSource second = new RandomFoodSource(new Random(11));
        List<Food> fromFirst = new ArrayList<>();
        List<Food> fromSecond = new ArrayList<>();

        for (int i = 0; i < 5; i++) {
            fromFirst.add(first.place(free));
            fromSecond.add(second.place(free));
        }

        assertEquals(fromFirst, fromSecond);
    }

    @Test
    @DisplayName("the body lists only the snake's own cells, head first")
    void bodyAfterManySteps() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(0, 0), WRAP, foodAt(at(1, 0), at(2, 0)), FLAT);
        for (int i = 0; i < 6; i++) {
            game.step();
        }

        assertEquals(List.of(at(1, 0), at(0, 0), at(4, 0)), game.body());
    }

    @Test
    @DisplayName("a start outside the grid is rejected")
    void startOffTheGrid() {
        assertThrows(IllegalArgumentException.class, () -> new SnakeGame(FIVE_BY_FIVE, at(5, 0), WRAP, foodAt(), FLAT));
    }

    @Test
    @DisplayName("missing arguments fail fast with NullPointerException")
    void nulls() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(), FLAT);

        assertThrows(NullPointerException.class, () -> game.turn(null));
        assertThrows(NullPointerException.class, () -> new SnakeGame(null, at(2, 2), WRAP, foodAt(), FLAT));
        assertThrows(NullPointerException.class, () -> new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, null, FLAT));
    }

    private static Position at(int x, int y) {
        return new Position(x, y);
    }

    /** Food appears on these cells in order, then on the last free cell, out of the snake's way. */
    private static FoodSource foodAt(Position... cells) {
        Deque<Position> script = new ArrayDeque<>(List.of(cells));
        return free -> new Food(script.isEmpty() ? free.get(free.size() - 1) : script.poll(), FoodType.APPLE);
    }
}
