package atm.machine;

import java.util.Optional;

/**
 * One link in the dispensing chain. It holds the notes of one denomination, hands out as many as it can without going
 * over the amount, and passes whatever is left to the next link.
 */
final class NoteDispenser {
    private final Denomination denomination;
    /** The link for the next smaller notes, or null at the end of the chain. */
    private final NoteDispenser next;
    private int count;

    NoteDispenser(Denomination denomination, int count, NoteDispenser next) {
        this.denomination = denomination;
        this.count = count;
        this.next = next;
    }

    /** The notes this link and the ones after it would hand out for the amount, or empty if they cannot make it. */
    Optional<Banknotes> plan(long cents) {
        int notes = (int) Math.min(cents / denomination.cents(), count);
        Banknotes mine = Banknotes.of(denomination, notes);
        long rest = cents - notes * denomination.cents();
        if (rest == 0) {
            return Optional.of(mine);
        }
        if (next == null) {
            return Optional.empty();
        }
        return next.plan(rest).map(mine::plus);
    }

    /** Hands out this link's share of the notes, then passes the rest on. */
    void take(Banknotes notes) {
        count -= notes.count(denomination);
        if (next != null) {
            next.take(notes);
        }
    }

    /** The notes this link and the ones after it still hold. */
    Banknotes left() {
        Banknotes mine = Banknotes.of(denomination, count);
        return next == null ? mine : mine.plus(next.left());
    }
}
