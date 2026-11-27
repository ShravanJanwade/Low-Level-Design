package dailygrind.payments;

/** Thrown when a prepaid card holds less money than a charge needs. */
public class InsufficientFundsException extends RuntimeException {
    private final long shortfallCents;

    public InsufficientFundsException(long balanceCents, long amountCents) {
        super("Balance " + balanceCents + " cents is " + (amountCents - balanceCents)
                + " cents short of " + amountCents + " cents");
        this.shortfallCents = amountCents - balanceCents;
    }

    public long shortfallCents() {
        return shortfallCents;
    }
}
