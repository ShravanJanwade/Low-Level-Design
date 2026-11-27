package parkinglot.exception;

import parkinglot.model.Vehicle;

/** Thrown when no free spot can take the vehicle at the gate. */
public final class NoSpotAvailableException extends RuntimeException {
    public NoSpotAvailableException(Vehicle vehicle) {
        super("No free spot for " + vehicle.type() + " " + vehicle.plate());
    }
}
