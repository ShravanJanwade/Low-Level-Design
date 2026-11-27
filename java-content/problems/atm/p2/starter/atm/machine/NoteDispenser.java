package atm.machine;

import java.util.Optional;

/**
 * One link in the dispensing chain. It holds the notes of one denomination, hands out as many as it can without going
 * over the amount, and passes whatever is left to the next link.
 */
final class NoteDispenser {

    NoteDispenser(Denomination denomination, int count, NoteDispenser next) {
        throw new UnsupportedOperationException("Part 2: keep the denomination, the number of notes and the next link");
    }

    /** The notes this link and the ones after it would hand out for the amount, or empty if they cannot make it. */
    Optional<Banknotes> plan(long cents) {
        throw new UnsupportedOperationException("Part 2: take what this link can, and ask the next link for the rest");
    }

    /** Hands out this link's share of the notes, then passes the rest on. */
    void take(Banknotes notes) {
        throw new UnsupportedOperationException("Part 2: take this link's notes, then pass the rest on");
    }

    /** The notes this link and the ones after it still hold. */
    Banknotes left() {
        throw new UnsupportedOperationException("Part 2: this link's notes plus the next link's");
    }
}
