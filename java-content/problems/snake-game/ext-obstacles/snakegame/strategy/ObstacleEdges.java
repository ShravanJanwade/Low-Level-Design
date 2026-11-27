package snakegame.strategy;

import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import snakegame.model.Direction;
import snakegame.model.Grid;
import snakegame.model.Position;

/** Wraps another edge rule and adds walls inside the grid: moving onto one is a crash, and food never lands there. */
public final class ObstacleEdges implements EdgeRule {
    private final EdgeRule edges;
    private final Set<Position> walls;

    public ObstacleEdges(EdgeRule edges, Set<Position> walls) {
        this.edges = Objects.requireNonNull(edges, "edges");
        this.walls = Set.copyOf(Objects.requireNonNull(walls, "walls"));
    }

    @Override
    public Optional<Position> next(Position cell, Direction heading, Grid grid) {
        return edges.next(cell, heading, grid).filter(this::isOpen);
    }

    @Override
    public boolean isOpen(Position cell) {
        return !walls.contains(cell) && edges.isOpen(cell);
    }
}
