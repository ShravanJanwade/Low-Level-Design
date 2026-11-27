package atm.machine;

/** The ATM's notes cannot make the amount asked for. Leave this file as it is. */
public final class CannotDispenseException extends RuntimeException {
    public CannotDispenseException(String message) {
        super(message);
    }
}
