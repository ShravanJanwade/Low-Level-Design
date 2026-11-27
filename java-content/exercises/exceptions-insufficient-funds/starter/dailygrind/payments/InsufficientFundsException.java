package dailygrind.payments;

/** Thrown when a prepaid card holds less money than a charge needs. */
public class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException(long balanceCents, long amountCents) {
        super("Say how many cents are missing");
    }

    public long shortfallCents() {
        throw new UnsupportedOperationException("Return how many cents are missing");
    }
}
