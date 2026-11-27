package carrental.exception;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;

/** Thrown when no car of the class is free for every day of the period. */
public final class NoCarAvailableException extends RuntimeException {
    public NoCarAvailableException(CarClass carClass, RentalPeriod period) {
        super("No " + carClass + " car is free from " + period);
    }
}
