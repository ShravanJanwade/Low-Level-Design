package dailygrind.bank;

/** Thrown when the account holds less money than a withdrawal asks for. */
public final class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException(long balanceCents, long requestedCents) {
        super("Balance is " + balanceCents + " cents; cannot withdraw " + requestedCents);
    }
}
