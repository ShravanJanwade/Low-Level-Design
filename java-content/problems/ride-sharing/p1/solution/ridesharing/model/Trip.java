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
}
