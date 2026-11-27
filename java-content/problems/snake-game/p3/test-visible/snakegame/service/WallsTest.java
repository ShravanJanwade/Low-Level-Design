package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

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
import snakegame.strategy.FlatScoring;
import snakegame.strategy.FoodSource;
import snakegame.strategy.SolidEdges;
import snakegame.strategy.WrapAroundEdges;

@DisplayName("SnakeGame, part 2: walls and self-collision")
class WallsTest {
    private static final FlatScoring FLAT = new FlatScoring();
    private static final Grid SIX_BY_FOUR = new Grid(6, 4);

    @Test
    @DisplayName("with solid edges, stepping off the grid crashes the snake and leaves it where it was")
    void wallCrash() {
        SnakeGame game = new SnakeGame(SIX_BY_FOUR, at(0, 0), new SolidEdges(), foodAt(at(5, 3)), FLAT);

        game.turn(Direction.UP);
        game.step();

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(at(0, 0), game.head());
    }

    @Test
    @DisplayName("running into its own body crashes the snake")
    void bodyCrash() {
        SnakeGame game = longSnake(at(1, 0), at(2, 0), at(3, 0), at(4, 0));

        moves(game, Direction.DOWN, Direction.LEFT, Direction.UP);

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(at(3, 1), game.head());
    }

    @Test
    @DisplayName("the head may move into the cell the tail is leaving")
    void chasingTheTail() {
        SnakeGame game = longSnake(at(1, 0), at(2, 0), at(3, 0));

        moves(game, Direction.DOWN, Direction.LEFT, Direction.UP);

        assertEquals(GameStatus.RUNNING, game.status());
        assertEquals(List.of(at(2, 0), at(2, 1), at(3, 1), at(3, 0)), game.body());
    }

    @Test
    @DisplayName("a crashed game refuses further steps and turns with IllegalStateException")
    void crashedGameIsOver() {
        SnakeGame game = new SnakeGame(SIX_BY_FOUR, at(0, 0), new SolidEdges(), foodAt(at(5, 3)), FLAT);
        game.turn(Direction.UP);
        game.step();

        assertThrows(IllegalStateException.class, game::step);
        assertThrows(IllegalStateException.class, () -> game.turn(Direction.DOWN));
    }

    @Test
    @DisplayName("with wrap-around edges the same move keeps the game running")
    void wrapNeverCrashes() {
        SnakeGame game = new SnakeGame(SIX_BY_FOUR, at(0, 0), new WrapAroundEdges(), foodAt(at(5, 3)), FLAT);

        game.turn(Direction.UP);
        game.step();

        assertEquals(GameStatus.RUNNING, game.status());
        assertEquals(at(0, 3), game.head());
    }

    @Test
    @DisplayName("covering every cell wins the game")
    void fillingTheGridWins() {
        SnakeGame game = new SnakeGame(new Grid(3, 1), at(0, 0), new SolidEdges(), foodAt(at(1, 0), at(2, 0)), FLAT);

        game.step();
        game.step();

        assertEquals(GameStatus.WON, game.status());
        assertTrue(game.food().isEmpty());
    }

    /** A snake grown along the top row by eating food on these cells, one per step, heading right. */
    private static SnakeGame longSnake(Position... meals) {
        SnakeGame game = new SnakeGame(SIX_BY_FOUR, at(0, 0), new SolidEdges(), foodAt(meals), FLAT);
        for (int i = 0; i < meals.length; i++) {
            game.step();
        }
        return game;
    }

    private static void moves(SnakeGame game, Direction... directions) {
        for (Direction direction : directions) {
            game.turn(direction);
            game.step();
        }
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
