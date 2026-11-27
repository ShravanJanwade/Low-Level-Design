package carrental.model;

/** Where a reservation stands: waiting for the customer, out on the road, or finished. */
public enum ReservationStatus {
    RESERVED,
    PICKED_UP,
    RETURNED
}
