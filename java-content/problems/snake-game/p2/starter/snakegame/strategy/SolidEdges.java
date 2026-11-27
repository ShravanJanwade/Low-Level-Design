package snakegame.strategy;

import java.util.Optional;
import snakegame.model.Direction;
import snakegame.model.Grid;
import snakegame.model.Position;

/** Edges that are walls: a step off the grid is a crash. */
public final class SolidEdges implements EdgeRule {

    @Override
    public Optional<Position> next(Position cell, Direction heading, Grid grid) {
        throw new UnsupportedOperationException("Part 2: the next cell, or empty when it is off the grid");
    }
}
