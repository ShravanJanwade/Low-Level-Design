package dailygrind.cards;

/** Moves credit from one customer's gift card to another's. */
public final class CardTransfers {
    /** Locks the paying card, then the receiving card, and moves the money. */
    public void transfer(GiftCard from, GiftCard to, long cents) {
        if (from == to || cents <= 0) {
            throw new IllegalArgumentException("a transfer needs two cards and a positive amount");
        }
        synchronized (from) {
            synchronized (to) {
                from.withdraw(cents);
                to.deposit(cents);
            }
        }
    }
}
