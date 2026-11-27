package qasite.exception;

/** Thrown when a user id was never added to the site. */
public final class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(String userId) {
        super("No user " + userId);
    }
}
