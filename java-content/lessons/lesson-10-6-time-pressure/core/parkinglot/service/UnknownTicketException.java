package parkinglot.service;

/** Thrown when a ticket number does not belong to a car in the lot. */
public final class UnknownTicketException extends RuntimeException {
    public UnknownTicketException(int ticketNumber) {
        super("no car has ticket " + ticketNumber);
    }
}
