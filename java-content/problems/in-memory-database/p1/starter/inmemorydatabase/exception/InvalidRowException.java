package inmemorydatabase.exception;

/** Thrown when a row does not fit its table: a column has no value, or a value has the wrong type. */
public final class InvalidRowException extends RuntimeException {
    public InvalidRowException(String message) {
        super(message);
    }
}
