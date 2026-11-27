package ridesharing.model;

import java.util.Objects;

/** A point on the city's street grid, counted in blocks east (x) and north (y) of the center. */
public record Location(int x, int y) {
    /** How many blocks apart two points are when you drive along the grid's streets. */
    public int distanceTo(Location other) {
        Objects.requireNonNull(other, "other");
        return Math.abs(x - other.x) + Math.abs(y - other.y);
    }

    @Override
    public String toString() {
        return "(" + x + ", " + y + ")";
    }
}
