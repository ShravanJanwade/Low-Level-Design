package dailygrind.giftcards;

/** Charges gift cards at the counter. */
public final class Till {
    /** Takes a payment, locking the card around the check, the update and the statement line. */
    public void charge(GiftCard card, long cents) {
        synchronized (card) {
            long balance = card.getBalanceCents();
            if (balance < cents) {
                throw new InsufficientBalanceException(balance, cents);
            }
            card.setBalanceCents(balance - cents);
            card.addLine("paid " + cents);
        }
    }
}
