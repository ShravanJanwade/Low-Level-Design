package snakegame.service;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.GameStatus;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.model.Snake;
import snakegame.strategy.EdgeRule;
import snakegame.strategy.FoodSource;

/** One game of snake on a grid whose edges wrap around: the snake moves, eats and grows. */
public final class SnakeGame {
    private final Grid grid;
    private final FoodSource foodSource;
    private final Snake snake;
    private Direction heading = Direction.RIGHT;
    private Direction lastMoved = Direction.RIGHT;
    private Food food; // null once no free cell is left
    private int pendingGrowth;

    public SnakeGame(Grid grid, Position start, FoodSource foodSource) {
        this.grid = Objects.requireNonNull(grid, "grid");
        Objects.requireNonNull(start, "start");
        if (!grid.contains(start)) {
            throw new IllegalArgumentException("The start " + start + " is not on the grid");
        }
        this.foodSource = Objects.requireNonNull(foodSource, "foodSource");
        this.snake = new Snake(start);
        placeFood();
    }

    /** Part 2: a game whose edges follow the given rule. It replaces the constructor above. */
    public SnakeGame(Grid grid, Position start, EdgeRule edges, FoodSource foodSource) {
        throw new UnsupportedOperationException("Part 2: keep the edge rule as well, and start the game running");
    }

    /** Part 2: RUNNING, CRASHED or WON. */
    public GameStatus status() {
        throw new UnsupportedOperationException("Part 2: say whether the game is running, crashed or won");
    }

    /** Heads the snake in a new direction from the next step on; turning straight back is ignored. */
    public void turn(Direction direction) {
        Objects.requireNonNull(direction, "direction");
        if (direction != lastMoved.opposite()) {
            heading = direction;
        }
    }

    /** Moves the snake one cell, wrapping around the edges, and eats any food on the new cell. */
    public void step() {
        Position next = grid.wrap(snake.head().plus(heading));
        boolean eats = food != null && food.position().equals(next);
        if (eats) {
            pendingGrowth += food.type().growth();
        }
        boolean growing = pendingGrowth > 0;
        if (growing) {
            pendingGrowth--;
        }
        snake.advance(next, growing);
        lastMoved = heading;
        if (eats) {
            placeFood();
        }
    }

    public Position head() {
        return snake.head();
    }

    /** The snake's cells from head to tail. */
    public List<Position> body() {
        return snake.cells();
    }

    public int length() {
        return snake.length();
    }

    public Direction heading() {
        return heading;
    }

    /** The food on the grid, or empty once the snake covers every cell. */
    public Optional<Food> food() {
        return Optional.ofNullable(food);
    }

    /** Asks the food source for food on a free cell, and checks that the cell really is free. */
    private void placeFood() {
        List<Position> free = grid.cells().stream().filter(cell -> !snake.occupies(cell)).toList();
        if (free.isEmpty()) {
            food = null;
            return;
        }
        Food placed = Objects.requireNonNull(foodSource.place(free), "the food source returned no food");
        if (!free.contains(placed.position())) {
            throw new IllegalStateException("The food source chose " + placed.position() + ", which is not free");
        }
        food = placed;
    }
}
