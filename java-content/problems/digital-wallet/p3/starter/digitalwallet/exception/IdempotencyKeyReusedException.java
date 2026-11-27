package digitalwallet.exception;

/** Thrown when an idempotency key that already made one transfer comes back with a different one. */
public final class IdempotencyKeyReusedException extends RuntimeException {
    public IdempotencyKeyReusedException(String key) {
        super("Key " + key + " was already used for a different transfer");
    }
}
