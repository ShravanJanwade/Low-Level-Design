package snakegame.model;

import java.util.Objects;

/** A cell on the grid: x counts columns from the left, y counts rows from the top. */
public record Position(int x, int y) {

    /** The neighboring cell in a direction. It may lie off the grid; the grid decides what that means. */
    public Position plus(Direction direction) {
        Objects.requireNonNull(direction, "direction");
        return new Position(x + direction.dx(), y + direction.dy());
    }

    @Override
    public String toString() {
        return "(" + x + "," + y + ")";
    }
}
