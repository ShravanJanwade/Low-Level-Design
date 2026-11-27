package parkinglot.exception;

/** Thrown when a vehicle with the same plate is already inside the lot. */
public final class VehicleAlreadyParkedException extends RuntimeException {
    public VehicleAlreadyParkedException(String plate) {
        super(plate + " is already parked");
    }
}
