package dailygrind.specials;

import java.util.Objects;

/** The specials board. An editor checks it out, and nobody else may edit until it is checked in. */
public final class SpecialsBoard {
    private Board board; // guarded by this
    private String checkedOutBy; // guarded by this; null while nobody is editing

    public SpecialsBoard(Board first) {
        this.board = Objects.requireNonNull(first, "first");
    }

    public synchronized Board current() {
        return board;
    }

    /** Locks the board for one editor and hands it over. */
    public synchronized Board checkOut(String editor) {
        if (checkedOutBy != null) {
            throw new IllegalStateException("The board is being edited by " + checkedOutBy);
        }
        checkedOutBy = Objects.requireNonNull(editor, "editor");
        return board;
    }

    /** Saves the editor's board and unlocks it for everyone else. */
    public synchronized void checkIn(String editor, Board edited) {
        if (!Objects.equals(editor, checkedOutBy)) {
            throw new IllegalStateException(editor + " does not have the board checked out");
        }
        board = Objects.requireNonNull(edited, "edited");
        checkedOutBy = null;
    }
}
