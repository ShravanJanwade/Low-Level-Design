package dailygrind.cards;

/** Moves everything left on an old gift card onto another card. */
public final class CardMerger {
    /** Moves the whole balance while both cards are locked, in the order CardLocks decides. */
    public void merge(GiftCard old, GiftCard into) {
        if (old == into) {
            throw new IllegalArgumentException("a card cannot merge into itself");
        }
        CardLocks.withBoth(
                old,
                into,
                () -> {
                    long all = old.balanceCents();
                    old.withdraw(all);
                    into.deposit(all);
                });
    }
}
