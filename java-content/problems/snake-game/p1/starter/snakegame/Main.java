package snakegame;

import java.util.List;
import java.util.Random;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.service.SnakeGame;
import snakegame.strategy.RandomFoodSource;

/** Runs part 1: a snake steers toward apples placed by a seeded Random, grows, and wraps around an edge. */
public final class Main {
    private static final int STEPS = 14;

    public static void main(String[] args) {
        SnakeGame game = new SnakeGame(new Grid(8, 5), new Position(0, 2), new RandomFoodSource(new Random(42)));
        System.out.println("Snake at " + game.head() + ", first apple at " + applePosition(game));
        for (int step = 1; step <= STEPS; step++) {
            Position apple = applePosition(game);
            game.turn(toward(game.head(), apple));
            game.step();
            if (game.head().equals(apple)) {
                System.out.println("Step " + step + ": ate the apple at " + apple + ", length " + game.length()
                        + ", next apple at " + applePosition(game));
            }
        }
        System.out.println("Body, head first: " + game.body());

        SnakeGame edge = new SnakeGame(new Grid(3, 3), new Position(2, 1), Main::lastFreeCell);
        edge.step();
        System.out.println("On a 3x3 grid the snake leaves (2,1) to the right and comes back at " + edge.head());
    }

    /** A direction that brings the head closer to the target: across first, then up or down. */
    private static Direction toward(Position head, Position target) {
        if (target.x() != head.x()) {
            return target.x() > head.x() ? Direction.RIGHT : Direction.LEFT;
        }
        return target.y() > head.y() ? Direction.DOWN : Direction.UP;
    }

    private static Position applePosition(SnakeGame game) {
        return game.food().map(Food::position).orElseThrow();
    }

    private static Food lastFreeCell(List<Position> freeCells) {
        return new Food(freeCells.get(freeCells.size() - 1), FoodType.APPLE);
    }
}
