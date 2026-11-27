package splitwise;

/** Thrown when a command or query names a user the service does not know. */
public final class UnknownUserException extends RuntimeException {
    public UnknownUserException(String user) {
        super("unknown user " + user);
    }
}
