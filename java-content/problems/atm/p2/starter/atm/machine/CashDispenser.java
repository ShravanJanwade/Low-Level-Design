package atm.machine;

import java.util.Optional;

/** The ATM's cash: a chain of NoteDispensers from the largest note to the smallest. */
public final class CashDispenser {

    public CashDispenser(Banknotes loaded) {
        throw new UnsupportedOperationException("Part 2: build the chain of note dispensers, largest notes first");
    }

    /** The notes the chain would hand out for the amount, or empty if its notes cannot make it. Hands out nothing. */
    public Optional<Banknotes> plan(long cents) {
        throw new UnsupportedOperationException("Part 2: ask the first link of the chain");
    }

    /** Hands out the notes. Throws IllegalStateException, handing out nothing, if the ATM does not hold them all. */
    public void dispense(Banknotes notes) {
        throw new UnsupportedOperationException("Part 2: check the notes are there, then take them from the chain");
    }

    public Banknotes notesLeft() {
        throw new UnsupportedOperationException("Part 2: collect what every link still holds");
    }
}
