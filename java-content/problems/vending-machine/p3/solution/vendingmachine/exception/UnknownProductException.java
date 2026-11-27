package vendingmachine.exception;

/** Thrown when a slot code does not match any slot in the machine. */
public final class UnknownProductException extends RuntimeException {
    public UnknownProductException(String code) {
        super("No slot has the code " + code);
    }
}
