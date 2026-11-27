package ridesharing.exception;

/** Thrown for a trip id the service never issued. */
public final class TripNotFoundException extends RuntimeException {
    public TripNotFoundException(String tripId) {
        super("No trip has the id " + tripId);
    }
}
