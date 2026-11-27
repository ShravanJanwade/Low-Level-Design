package kvstore;

/** Thrown by commit or rollback when no transaction is open. */
public final class NoTransactionException extends RuntimeException {
    public NoTransactionException() {
        super("no transaction is open");
    }
}
