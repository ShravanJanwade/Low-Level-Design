package parkinglot.model;

import java.time.Instant;
import java.util.Objects;

/** Proof of parking: which vehicle is in which spot, and since when. */
public record Ticket(String id, Vehicle vehicle, String spotId, Instant entryTime) {
    public Ticket {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(vehicle, "vehicle");
        Objects.requireNonNull(spotId, "spotId");
        Objects.requireNonNull(entryTime, "entryTime");
    }
}
