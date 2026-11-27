package librarymanagement.exception;

/** Thrown when someone tries to borrow a book that is not on the shelf for them. */
public final class BookUnavailableException extends RuntimeException {
    public BookUnavailableException(String message) {
        super(message);
    }
}
