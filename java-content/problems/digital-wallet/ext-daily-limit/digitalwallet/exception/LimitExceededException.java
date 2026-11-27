package digitalwallet.exception;

/** Thrown when a transfer would take an account past its transfer limit. */
public final class LimitExceededException extends RuntimeException {
    public LimitExceededException(String accountId, long amountCents) {
        super(accountId + " cannot send " + amountCents + " more cents today: that would pass its daily limit");
    }
}
