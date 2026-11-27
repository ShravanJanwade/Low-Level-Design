package elevator.exception;

/** Thrown when no car can take a call: the fire alarm is on, or the car is out of service. */
public final class CallRefusedException extends RuntimeException {
    public CallRefusedException(String message) {
        super(message);
    }
}
