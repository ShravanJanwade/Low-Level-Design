package ridesharing.model;

import java.util.Objects;

/** The bill for a completed trip: how many started minutes the ride took, and the fare in cents. */
public record Receipt(Trip trip, long rideMinutes, long fareCents) {
    public Receipt {
        Objects.requireNonNull(trip, "trip");
        if (rideMinutes < 0 || fareCents < 0) {
            throw new IllegalArgumentException("Minutes and fares cannot be negative");
        }
    }
}
