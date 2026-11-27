package digitalwallet.exception;

/** Thrown when an account would have to go below zero to pay. */
public final class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException(String accountId, long balanceCents, long amountCents) {
        super(accountId + " has " + balanceCents + " cents, not the " + amountCents + " this transfer needs");
    }
}
