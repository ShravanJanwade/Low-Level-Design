package ridesharing.model;

import java.util.Objects;

/** A ride from a pickup point to a drop-off point, and the driver matched to it. */
public record Trip(String id, String riderId, String driverId, Location pickup, Location dropoff) {
    public Trip {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(riderId, "riderId");
        Objects.requireNonNull(driverId, "driverId");
        Objects.requireNonNull(pickup, "pickup");
        Objects.requireNonNull(dropoff, "dropoff");
    }

    /** Part 2: where this trip stands in its lifecycle. */
    public TripStatus status() {
        throw new UnsupportedOperationException("Part 2: give each trip a status");
    }

    /** Part 2: the surge quoted when the ride was requested, as a percentage. */
    public int surgePercent() {
        throw new UnsupportedOperationException("Part 2: keep the surge quoted at request time");
    }
}
