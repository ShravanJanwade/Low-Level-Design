package carrental.exception;

/** Thrown for a reservation id the rental company never issued. */
public final class ReservationNotFoundException extends RuntimeException {
    public ReservationNotFoundException(String reservationId) {
        super("No reservation with id " + reservationId);
    }
}
