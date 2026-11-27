package snakegame.strategy;

import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Grid;
import snakegame.model.Position;

/** Edges that join up: the snake leaves one side and comes back on the opposite side. */
public final class WrapAroundEdges implements EdgeRule {

    @Override
    public Optional<Position> next(Position cell, Direction heading, Grid grid) {
        return Optional.of(grid.wrap(cell.plus(heading)));
    }
}
