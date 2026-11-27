package snakegame.strategy;

import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Grid;
import snakegame.model.Position;

/** What the edges of the grid do to a snake that reaches them. Leave this file as it is. */
public interface EdgeRule {
    /** The cell the head moves to from {@code cell}, or empty when a wall is in the way. */
    Optional<Position> next(Position cell, Direction heading, Grid grid);
}
