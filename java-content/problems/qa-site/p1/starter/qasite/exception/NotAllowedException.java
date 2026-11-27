package qasite.exception;

/** Thrown when a user tries something the site's rules forbid, such as voting on their own post. */
public final class NotAllowedException extends RuntimeException {
    public NotAllowedException(String message) {
        super(message);
    }
}
