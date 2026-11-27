package splitwise.exception;

/** Thrown when a split's amounts or percentages do not fit the expense. */
public final class InvalidSplitException extends RuntimeException {
    public InvalidSplitException(String message) {
        super(message);
    }
}
