package featureflags;

/** Thrown when code asks about a flag nobody registered, which usually means a typo in the name. */
public final class UnknownFlagException extends RuntimeException {
    public UnknownFlagException(String flagName) {
        super("Unknown flag: " + flagName);
    }
}
