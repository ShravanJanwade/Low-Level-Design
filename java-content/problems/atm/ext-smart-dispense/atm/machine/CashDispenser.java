package atm.machine;

import java.util.Objects;
import java.util.Optional;

/** The ATM's cash: a chain of NoteDispensers from the largest note to the smallest. */
public final class CashDispenser {
    /** The link for the largest notes; each link knows only the next one. */
    private final NoteDispenser first;

    public CashDispenser(Banknotes loaded) {
        Objects.requireNonNull(loaded, "loaded");
        Denomination[] largestFirst = Denomination.values();
        NoteDispenser next = null;
        for (int i = largestFirst.length - 1; i >= 0; i--) {
            next = new NoteDispenser(largestFirst[i], loaded.count(largestFirst[i]), next);
        }
        this.first = next;
    }

    /** The notes the chain would hand out for the amount, or empty if its notes cannot make it. Hands out nothing. */
    public Optional<Banknotes> plan(long cents) {
        return cents <= 0 ? Optional.empty() : first.plan(cents);
    }

    /** Hands out the notes. Throws IllegalStateException, handing out nothing, if the ATM does not hold them all. */
    public void dispense(Banknotes notes) {
        Banknotes left = notesLeft();
        for (Denomination denomination : Denomination.values()) {
            if (notes.count(denomination) > left.count(denomination)) {
                throw new IllegalStateException("The ATM holds only " + left.count(denomination) + " x " + denomination);
            }
        }
        first.take(notes);
    }

    public Banknotes notesLeft() {
        return first.left();
    }
}
