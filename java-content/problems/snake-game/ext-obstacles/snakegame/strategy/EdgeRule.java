package snakegame.strategy;

import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Grid;
import snakegame.model.Position;

/** What the edges of the grid, and any walls inside it, do to a snake that reaches them. */
public interface EdgeRule {
    /** The cell the head moves to from {@code cell}, or empty when a wall is in the way. */
    Optional<Position> next(Position cell, Direction heading, Grid grid);

    /** Whether a cell can hold the snake or food at all. Plain edges leave every cell open. */
    default boolean isOpen(Position cell) {
        return true;
    }
}
