package vendingmachine;

/** Thrown when a selection costs more than the coins inserted; the coins stay in the machine. */
public final class NotEnoughMoneyException extends RuntimeException {
    private final long missingCents;

    public NotEnoughMoneyException(long missingCents) {
        super(missingCents + " cents missing");
        this.missingCents = missingCents;
    }

    public long missingCents() {
        return missingCents;
    }
}
