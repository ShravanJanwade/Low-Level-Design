package snakegame.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Optional;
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

@DisplayName("SnakeGame, part 2, hidden cases")
class WallsHiddenTest {
    private static final FlatScoring FLAT = new FlatScoring();
    private static final Grid SIX_BY_FOUR = new Grid(6, 4);

    @Test
    @DisplayName("a crash changes nothing: the body and the food stay as they were")
    void crashChangesNothing() {
        SnakeGame game = new SnakeGame(SIX_BY_FOUR, at(0, 0), new SolidEdges(), foodAt(at(1, 0), at(5, 3)), FLAT);
        game.step();
        List<Position> before = game.body();
        Optional<Food> food = game.food();

        game.turn(Direction.UP);
        game.step();

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(before, game.body());
        assertEquals(food, game.food());
    }

    @Test
    @DisplayName("the snake crashes into the right and bottom walls too")
    void otherWalls() {
        SnakeGame right = new SnakeGame(SIX_BY_FOUR, at(5, 1), new SolidEdges(), foodAt(at(0, 3)), FLAT);
        right.step();
        assertEquals(GameStatus.CRASHED, right.status());

        SnakeGame bottom = new SnakeGame(SIX_BY_FOUR, at(2, 3), new SolidEdges(), foodAt(at(0, 0)), FLAT);
        bottom.turn(Direction.DOWN);
        bottom.step();
        assertEquals(GameStatus.CRASHED, bottom.status());
    }

    @Test
    @DisplayName("SolidEdges gives the next cell on the grid and nothing past the edge")
    void solidEdges() {
        SolidEdges edges = new SolidEdges();

        assertEquals(Optional.of(at(3, 2)), edges.next(at(2, 2), Direction.RIGHT, SIX_BY_FOUR));
        assertEquals(Optional.empty(), edges.next(at(0, 2), Direction.LEFT, SIX_BY_FOUR));
        assertEquals(Optional.empty(), edges.next(at(4, 3), Direction.DOWN, SIX_BY_FOUR));
    }

    @Test
    @DisplayName("WrapAroundEdges brings the head back from every edge")
    void wrapAroundEdges() {
        WrapAroundEdges edges = new WrapAroundEdges();

        assertEquals(Optional.of(at(0, 2)), edges.next(at(5, 2), Direction.RIGHT, SIX_BY_FOUR));
        assertEquals(Optional.of(at(5, 2)), edges.next(at(0, 2), Direction.LEFT, SIX_BY_FOUR));
        assertEquals(Optional.of(at(1, 3)), edges.next(at(1, 0), Direction.UP, SIX_BY_FOUR));
        assertEquals(Optional.of(at(1, 0)), edges.next(at(1, 3), Direction.DOWN, SIX_BY_FOUR));
    }

    @Test
    @DisplayName("a won game refuses further steps")
    void wonGameIsOver() {
        SnakeGame game = new SnakeGame(new Grid(2, 1), at(0, 0), new WrapAroundEdges(), foodAt(at(1, 0)), FLAT);
        game.step();

        assertEquals(GameStatus.WON, game.status());
        assertThrows(IllegalStateException.class, game::step);
    }

    @Test
    @DisplayName("a snake that wraps around can still bite its own body")
    void wrappedBite() {
        SnakeGame game = new SnakeGame(new Grid(4, 3), at(0, 2), new WrapAroundEdges(),
                foodAt(at(0, 1), at(0, 0), at(1, 0), at(2, 0), at(3, 0), at(3, 1)), FLAT);
        moves(game, Direction.UP, Direction.UP, Direction.RIGHT, Direction.RIGHT, Direction.RIGHT, Direction.DOWN);
        assertEquals(7, game.length());

        game.turn(Direction.RIGHT);
        game.step();

        assertEquals(GameStatus.CRASHED, game.status());
        assertEquals(at(3, 1), game.head());
    }

    private static void moves(SnakeGame game, Direction... directions) {
        for (Direction direction : directions) {
            game.turn(direction);
            game.step();
        }
    }

    @Test
    @DisplayName("a new game is running")
    void newGameRuns() {
        assertEquals(GameStatus.RUNNING, new SnakeGame(SIX_BY_FOUR, at(0, 0), new SolidEdges(), foodAt(), FLAT).status());
    }

    @Test
    @DisplayName("a missing edge rule fails fast with NullPointerException")
    void nullEdges() {
        assertThrows(NullPointerException.class, () -> new SnakeGame(SIX_BY_FOUR, at(0, 0), null, foodAt(), FLAT));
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
