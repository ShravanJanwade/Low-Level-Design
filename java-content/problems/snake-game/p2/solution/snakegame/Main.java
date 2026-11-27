package snakegame;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Random;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.service.SnakeGame;
import snakegame.strategy.FoodSource;
import snakegame.strategy.RandomFoodSource;
import snakegame.strategy.SolidEdges;
import snakegame.strategy.WrapAroundEdges;

/** Runs parts 1 and 2: apples on a walled grid, a crash into the wall, the tail chased, and a crash into the body. */
public final class Main {
    private static final int STEPS = 14;

    public static void main(String[] args) {
        SnakeGame game = new SnakeGame(
                new Grid(8, 5), new Position(0, 2), new SolidEdges(), new RandomFoodSource(new Random(42)));
        System.out.println("Walled 8x5 grid. Snake at " + game.head() + ", first apple at " + applePosition(game));
        for (int step = 1; step <= STEPS; step++) {
            Position apple = applePosition(game);
            game.turn(toward(game, apple));
            game.step();
            if (game.head().equals(apple)) {
                System.out.println("Step " + step + ": ate the apple at " + apple + ", length " + game.length());
            }
        }
        game.turn(Direction.UP);
        while (!game.status().isOver()) {
            game.step();
        }
        System.out.println("Heading up from there: " + game.status() + " into the top wall at " + game.head());

        SnakeGame loop = new SnakeGame(new Grid(6, 4), new Position(0, 0), new SolidEdges(),
                foodAt(new Position(1, 0), new Position(2, 0), new Position(3, 0)));
        steps(loop, Direction.RIGHT, Direction.RIGHT, Direction.RIGHT, Direction.DOWN, Direction.LEFT, Direction.UP);
        System.out.println("Length 4, head into the cell the tail just left, " + loop.head() + ": " + loop.status());

        SnakeGame bite = new SnakeGame(new Grid(6, 4), new Position(0, 0), new SolidEdges(),
                foodAt(new Position(1, 0), new Position(2, 0), new Position(3, 0), new Position(4, 0)));
        steps(bite, Direction.RIGHT, Direction.RIGHT, Direction.RIGHT, Direction.RIGHT,
                Direction.DOWN, Direction.LEFT, Direction.UP);
        System.out.println("Length 5, head into its own body at (3,0): " + bite.status());

        SnakeGame wrap = new SnakeGame(new Grid(3, 3), new Position(2, 1), new WrapAroundEdges(), foodAt());
        wrap.step();
        System.out.println("Wrap-around 3x3 grid: the snake leaves (2,1) and comes back at " + wrap.head());
    }

    private static void steps(SnakeGame game, Direction... moves) {
        for (Direction move : moves) {
            game.turn(move);
            game.step();
        }
    }

    /** A direction that brings the head closer to the target, going around when the target is behind. */
    private static Direction toward(SnakeGame game, Position target) {
        Position head = game.head();
        Direction wanted;
        if (target.x() != head.x()) {
            wanted = target.x() > head.x() ? Direction.RIGHT : Direction.LEFT;
        } else {
            wanted = target.y() > head.y() ? Direction.DOWN : Direction.UP;
        }
        if (wanted == game.heading().opposite()) {
            return head.y() > 0 ? Direction.UP : Direction.DOWN;
        }
        return wanted;
    }

    private static Position applePosition(SnakeGame game) {
        return game.food().map(Food::position).orElseThrow();
    }

    /** Food on these cells in order, then on the last free cell, out of the snake's way. */
    private static FoodSource foodAt(Position... cells) {
        Deque<Position> script = new ArrayDeque<>(List.of(cells));
        return free -> new Food(script.isEmpty() ? free.get(free.size() - 1) : script.poll(), FoodType.APPLE);
    }
}
