package ridesharing.model;

/** Where a trip stands: matched with a driver, under way, or ended one way or the other. */
public enum TripStatus {
    MATCHED,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED
}
