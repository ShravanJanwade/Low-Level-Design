package snakegame.service;

import java.util.List;
import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Food;
import snakegame.model.Grid;
import snakegame.model.Position;
import snakegame.strategy.FoodSource;

/** One game of snake on a grid whose edges wrap around: the snake moves, eats and grows. */
public final class SnakeGame {

    public SnakeGame(Grid grid, Position start, FoodSource foodSource) {
        throw new UnsupportedOperationException(
                "Part 1: a one-cell snake at start, heading right, with the first food from the food source");
    }

    /** Heads the snake in a new direction from the next step on; turning straight back is ignored. */
    public void turn(Direction direction) {
        throw new UnsupportedOperationException("Part 1: change the heading, unless it points straight back");
    }

    /** Moves the snake one cell, wrapping around the edges, and eats any food on the new cell. */
    public void step() {
        throw new UnsupportedOperationException("Part 1: move the head, let the tail follow unless the snake grows");
    }

    public Position head() {
        throw new UnsupportedOperationException("Part 1: return the head's cell");
    }

    /** The snake's cells from head to tail. */
    public List<Position> body() {
        throw new UnsupportedOperationException("Part 1: return the cells from head to tail");
    }

    public int length() {
        throw new UnsupportedOperationException("Part 1: return how many cells the snake covers");
    }

    public Direction heading() {
        throw new UnsupportedOperationException("Part 1: return the direction of the next step");
    }

    /** The food on the grid, or empty once the snake covers every cell. */
    public Optional<Food> food() {
        throw new UnsupportedOperationException("Part 1: return the food, if any is left");
    }
}
