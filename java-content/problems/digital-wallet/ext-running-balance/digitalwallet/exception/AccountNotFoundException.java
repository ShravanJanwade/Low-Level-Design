package digitalwallet.exception;

/** Thrown when an account id was never opened in this wallet. */
public final class AccountNotFoundException extends RuntimeException {
    public AccountNotFoundException(String accountId) {
        super("No account " + accountId);
    }
}
