package ridesharing.exception;

import ridesharing.model.TripStatus;

/** Thrown when a trip is asked to make a move its lifecycle forbids, such as completing before pickup. */
public final class InvalidTripStateException extends RuntimeException {
    public InvalidTripStateException(String tripId, TripStatus from, TripStatus to) {
        super("Trip " + tripId + " is " + from + " and cannot become " + to);
    }
}
