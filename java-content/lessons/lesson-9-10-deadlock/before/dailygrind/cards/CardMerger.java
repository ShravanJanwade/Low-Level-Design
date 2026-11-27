package dailygrind.cards;

/** Moves everything left on an old gift card onto another card. */
public final class CardMerger {
    /** Locks the old card, then the card it merges into, and moves the whole balance. */
    public void merge(GiftCard old, GiftCard into) {
        if (old == into) {
            throw new IllegalArgumentException("a card cannot merge into itself");
        }
        synchronized (old) {
            synchronized (into) {
                long all = old.balanceCents();
                old.withdraw(all);
                into.deposit(all);
            }
        }
    }
}
