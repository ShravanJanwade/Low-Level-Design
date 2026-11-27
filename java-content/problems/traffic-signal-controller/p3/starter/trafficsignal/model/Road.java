package trafficsignal.model;

/** The two roads that cross at an intersection. */
public enum Road {
    NORTH_SOUTH,
    EAST_WEST;

    /** The road that crosses this one. */
    public Road other() {
        return this == NORTH_SOUTH ? EAST_WEST : NORTH_SOUTH;
    }
}
