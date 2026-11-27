package librarymanagement.exception;

/** Thrown when a book id is not in the catalog. */
public final class BookNotFoundException extends RuntimeException {
    public BookNotFoundException(String bookId) {
        super("No book with id " + bookId);
    }
}
