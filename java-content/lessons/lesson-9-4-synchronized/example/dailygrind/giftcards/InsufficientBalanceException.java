package dailygrind.giftcards;

/** Thrown when a gift card has too little money left for a payment. */
public final class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(long balanceCents, long requestedCents) {
        super("Balance is " + balanceCents + " cents, not enough for " + requestedCents);
    }
}
