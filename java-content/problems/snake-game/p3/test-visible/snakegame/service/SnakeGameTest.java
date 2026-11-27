package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Optional;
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
import snakegame.strategy.WrapAroundEdges;

@DisplayName("SnakeGame, part 1 rules on a wrap-around grid")
class SnakeGameTest {
    private static final FlatScoring FLAT = new FlatScoring();
    private static final Grid FIVE_BY_FIVE = new Grid(5, 5);
    private static final EdgeRule WRAP = new WrapAroundEdges();

    @Test
    @DisplayName("a new snake is one cell long, heads right and has food on the grid")
    void newGame() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(4, 4)), FLAT);

        assertEquals(1, game.length());
        assertEquals(at(2, 2), game.head());
        assertEquals(Direction.RIGHT, game.heading());
        assertEquals(Optional.of(new Food(at(4, 4), FoodType.APPLE)), game.food());
    }

    @Test
    @DisplayName("each step moves the head one cell in its heading")
    void stepMovesTheHead() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(4, 4)), FLAT);

        game.step();

        assertEquals(at(3, 2), game.head());
        assertEquals(1, game.length());
    }

    @Test
    @DisplayName("a turn changes the direction of the next step")
    void turnChangesDirection() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(4, 4)), FLAT);

        game.turn(Direction.DOWN);
        game.step();

        assertEquals(at(2, 3), game.head());
    }

    @Test
    @DisplayName("turning straight back is ignored")
    void noReversing() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(4, 4)), FLAT);

        game.turn(Direction.LEFT);
        game.step();

        assertEquals(Direction.RIGHT, game.heading());
        assertEquals(at(3, 2), game.head());
    }

    @Test
    @DisplayName("eating food grows the snake by one, and the tail stays put on that step")
    void eatingGrows() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(3, 2)), FLAT);

        game.step();

        assertEquals(2, game.length());
        assertEquals(List.of(at(3, 2), at(2, 2)), game.body());
    }

    @Test
    @DisplayName("a longer snake's body follows its head around a corner")
    void bodyFollowsHead() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(0, 0), WRAP, foodAt(at(1, 0), at(2, 0)), FLAT);
        game.step();
        game.step();

        game.turn(Direction.DOWN);
        game.step();

        assertEquals(List.of(at(2, 1), at(2, 0), at(1, 0)), game.body());
    }

    @Test
    @DisplayName("new food appears after a meal")
    void newFoodAfterAMeal() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(2, 2), WRAP, foodAt(at(3, 2), at(0, 0)), FLAT);

        game.step();

        assertEquals(Optional.of(new Food(at(0, 0), FoodType.APPLE)), game.food());
    }

    @Test
    @DisplayName("the snake leaves one edge and comes back at the opposite edge")
    void wrapsAround() {
        SnakeGame game = new SnakeGame(FIVE_BY_FIVE, at(4, 2), WRAP, foodAt(at(2, 4)), FLAT);

        game.step();
        assertEquals(at(0, 2), game.head());

        game.turn(Direction.UP);
        game.step();
        game.step();
        game.step();
        assertEquals(at(0, 4), game.head());
    }

    @Test
    @DisplayName("the food source sees only the free cells, row by row from the top left")
    void foodSourceSeesFreeCells() {
        List<List<Position>> offered = new ArrayList<>();
        FoodSource recording = free -> {
            offered.add(List.copyOf(free));
            return new Food(free.get(0), FoodType.APPLE);
        };

        new SnakeGame(new Grid(3, 2), at(0, 0), WRAP, recording, FLAT);

        assertEquals(List.of(List.of(at(1, 0), at(2, 0), at(0, 1), at(1, 1), at(2, 1))), offered);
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
