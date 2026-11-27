package movieticketbooking.model;

/** Where a booking stands: held while the customer pays, then confirmed, expired or cancelled. */
public enum BookingStatus {
    HELD,
    CONFIRMED,
    EXPIRED,
    CANCELLED
}
