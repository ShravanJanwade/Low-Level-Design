package ridesharing.model;

/** Where a trip stands: matched with a driver, under way, or ended one way or the other. */
public enum TripStatus {
    MATCHED,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED;

    /** Whether the lifecycle lets a trip in this status move to the next one. */
    public boolean canMoveTo(TripStatus next) {
        return switch (this) {
            case MATCHED -> next == IN_PROGRESS || next == CANCELLED;
            case IN_PROGRESS -> next == COMPLETED;
            case COMPLETED, CANCELLED -> false;
        };
    }
}
