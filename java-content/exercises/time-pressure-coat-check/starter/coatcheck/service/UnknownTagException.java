package coatcheck.service;

/** Thrown when someone tries to collect from a hook that holds no coat. */
public final class UnknownTagException extends RuntimeException {
    public UnknownTagException(int hook) {
        super("no coat on hook " + hook);
    }
}
