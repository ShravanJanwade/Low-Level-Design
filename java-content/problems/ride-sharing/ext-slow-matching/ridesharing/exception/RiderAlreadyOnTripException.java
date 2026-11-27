package ridesharing.exception;

/** Thrown when a rider who already has an open trip asks for another ride. */
public final class RiderAlreadyOnTripException extends RuntimeException {
    public RiderAlreadyOnTripException(String riderId) {
        super("Rider " + riderId + " already has an open trip");
    }
}
