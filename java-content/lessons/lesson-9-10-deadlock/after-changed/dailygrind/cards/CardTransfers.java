package dailygrind.cards;

/** Moves credit from one customer's gift card to another's. */
public final class CardTransfers {
    /** Moves the money while both cards are locked, in the order CardLocks decides. */
    public void transfer(GiftCard from, GiftCard to, long cents) {
        if (from == to || cents <= 0) {
            throw new IllegalArgumentException("a transfer needs two cards and a positive amount");
        }
        CardLocks.withBoth(
                from,
                to,
                () -> {
                    from.withdraw(cents);
                    to.deposit(cents);
                });
    }
}
