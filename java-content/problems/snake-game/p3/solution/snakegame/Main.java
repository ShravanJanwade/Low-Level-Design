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
import snakegame.strategy.ComboScoring;
import snakegame.strategy.FlatScoring;
import snakegame.strategy.FoodSource;
import snakegame.strategy.SolidEdges;
import snakegame.strategy.WrapAroundEdges;

/** Runs every part: a snake steers toward food of three kinds on a walled grid, scores combos, then crashes. */
public final class Main {
    private static final int MEALS = 4;
    private static final int COMBO_WINDOW = 3;

    public static void main(String[] args) {
        FoodSource menu = menu(new Random(42), FoodType.APPLE, FoodType.GOLDEN_APPLE, FoodType.FEAST, FoodType.APPLE);
        SnakeGame game = new SnakeGame(new Grid(8, 5), new Position(0, 2), new SolidEdges(), menu,
                new ComboScoring(new FlatScoring(), COMBO_WINDOW));
        System.out.println("Walled 8x5 grid, combo window " + COMBO_WINDOW + " steps. First food: " + describe(game));
        int meals = 0;
        for (int step = 1; meals < MEALS; step++) {
            Food target = game.food().orElseThrow();
            game.turn(toward(game, target.position()));
            game.step();
            if (game.head().equals(target.position())) {
                meals++;
                System.out.println("Step " + step + ": ate the " + target.type() + ", score " + game.score()
                        + ", length " + game.length() + ". Next: " + describe(game));
            }
        }
        Direction heading = game.heading();
        while (!game.status().isOver()) {
            game.step();
        }
        System.out.println("Straight on " + heading + ": " + game.status() + " at " + game.head() + ", length "
                + game.length() + ", " + game.score() + " points");

        SnakeGame wrap = new SnakeGame(new Grid(3, 3), new Position(2, 1), new WrapAroundEdges(),
                menu(new Random(1)), new FlatScoring());
        wrap.step();
        System.out.println("Wrap-around 3x3 grid: the snake leaves (2,1) and comes back at " + wrap.head());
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

    private static String describe(SnakeGame game) {
        return game.food().map(food -> food.type() + " at " + food.position()).orElse("none");
    }

    /** Serves these kinds of food in order, then apples, each on a free cell picked by the seeded Random. */
    private static FoodSource menu(Random random, FoodType... types) {
        Deque<FoodType> courses = new ArrayDeque<>(List.of(types));
        return free -> new Food(free.get(random.nextInt(free.size())),
                courses.isEmpty() ? FoodType.APPLE : courses.poll());
    }
}
