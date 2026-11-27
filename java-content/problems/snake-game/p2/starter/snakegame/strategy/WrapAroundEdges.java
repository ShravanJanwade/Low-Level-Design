package snakegame.strategy;

import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Grid;
import snakegame.model.Position;

/** Edges that join up: the snake leaves one side and comes back on the opposite side. */
public final class WrapAroundEdges implements EdgeRule {

    @Override
    public Optional<Position> next(Position cell, Direction heading, Grid grid) {
        throw new UnsupportedOperationException("Part 2: the next cell, brought back onto the grid from the far edge");
    }
}
