package paymentflow.exception;

/** Thrown when an idempotency key comes back with a different request from the one it was first used for. */
public final class IdempotencyKeyReusedException extends RuntimeException {
    public IdempotencyKeyReusedException(String idempotencyKey) {
        super("The key " + idempotencyKey + " was already used for a different payment");
    }
}
