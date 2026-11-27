package movieticketbooking.model;

/** Where a booking stands: held while the customer pays, then confirmed, expired or cancelled. */
public enum BookingStatus {
    HELD,
    CONFIRMED,
    EXPIRED,
    CANCELLED;

    /** Whether a booking may move from this status to the next: the whole lifecycle in one place. */
    public boolean canMoveTo(BookingStatus next) {
        return switch (this) {
            case HELD -> next != HELD;
            case CONFIRMED -> next == CANCELLED;
            case EXPIRED, CANCELLED -> false;
        };
    }
}
