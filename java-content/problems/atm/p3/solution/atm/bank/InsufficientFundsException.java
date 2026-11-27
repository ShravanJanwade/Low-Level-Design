package atm.bank;

/** The account holds less than the withdrawal asks for. Leave this file as it is. */
public final class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException(String message) {
        super(message);
    }
}
