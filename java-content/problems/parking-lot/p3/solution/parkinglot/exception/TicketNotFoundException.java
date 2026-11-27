package parkinglot.exception;

/** Thrown when a ticket id does not belong to a vehicle that is still parked. */
public final class TicketNotFoundException extends RuntimeException {
    public TicketNotFoundException(String ticketId) {
        super("No parked vehicle has ticket " + ticketId);
    }
}
