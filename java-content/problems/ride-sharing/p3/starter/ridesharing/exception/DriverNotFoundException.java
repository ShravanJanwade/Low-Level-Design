package ridesharing.exception;

/** Thrown for a driver id that was never registered. */
public final class DriverNotFoundException extends RuntimeException {
    public DriverNotFoundException(String driverId) {
        super("No driver has the id " + driverId);
    }
}
