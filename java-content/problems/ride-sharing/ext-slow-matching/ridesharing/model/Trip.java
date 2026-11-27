package ridesharing.model;

import java.time.Instant;
import java.util.Objects;
import ridesharing.exception.InvalidTripStateException;

/**
 * A ride from a pickup point to a drop-off point: its driver, the surge quoted when it was
 * requested, and where it stands since when. Each change of status makes a new Trip.
 */
public record Trip(
        String id,
        String riderId,
        String driverId,
        Location pickup,
        Location dropoff,
        int surgePercent,
        TripStatus status,
        Instant statusSince) {
    public Trip {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(riderId, "riderId");
        Objects.requireNonNull(driverId, "driverId");
        Objects.requireNonNull(pickup, "pickup");
        Objects.requireNonNull(dropoff, "dropoff");
        Objects.requireNonNull(status, "status");
        Objects.requireNonNull(statusSince, "statusSince");
        if (surgePercent <= 0) {
            throw new IllegalArgumentException("A surge must be a positive percentage, got " + surgePercent);
        }
    }

    /** How many blocks the ride covers, from pickup to drop-off. */
    public int blocks() {
        return pickup.distanceTo(dropoff);
    }

    /** The same trip in its next status from the given moment; refuses a move the lifecycle forbids. */
    public Trip moveTo(TripStatus next, Instant at) {
        if (!status.canMoveTo(next)) {
            throw new InvalidTripStateException(id, status, next);
        }
        return new Trip(id, riderId, driverId, pickup, dropoff, surgePercent, next, at);
    }
}
