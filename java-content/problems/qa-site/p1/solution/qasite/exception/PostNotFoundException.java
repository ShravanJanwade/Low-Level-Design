package qasite.exception;

/** Thrown when no question or answer of the expected kind has this id. */
public final class PostNotFoundException extends RuntimeException {
    public PostNotFoundException(String postId) {
        super("No such post " + postId);
    }
}
