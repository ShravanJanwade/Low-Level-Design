package inmemorydatabase.exception;

/** Thrown when a row would give a uniquely indexed column a value that another row already holds. */
public final class DuplicateKeyException extends RuntimeException {
    public DuplicateKeyException(String column, Object value) {
        super(column + " must be unique, and " + value + " is already taken");
    }
}
