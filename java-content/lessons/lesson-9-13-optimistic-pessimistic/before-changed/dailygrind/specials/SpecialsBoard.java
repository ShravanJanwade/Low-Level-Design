package dailygrind.specials;

import java.time.Duration;
import java.time.Instant;
import java.time.InstantSource;
import java.util.Objects;

/** The specials board, checked out to one editor at a time. A forgotten checkout expires. */
public final class SpecialsBoard {
    private static final Duration MAX_IDLE = Duration.ofMinutes(2);

    private final InstantSource clock;
    private Board board; // guarded by this
    private String checkedOutBy; // guarded by this; null while nobody is editing
    private Instant lastSeen; // guarded by this; when the editor last showed signs of life

    public SpecialsBoard(Board first, InstantSource clock) {
        this.board = Objects.requireNonNull(first, "first");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public synchronized Board current() {
        return board;
    }

    /** Locks the board for one editor, taking over a checkout that has gone quiet. */
    public synchronized Board checkOut(String editor) {
        if (checkedOutBy != null && !expired()) {
            throw new IllegalStateException("The board is being edited by " + checkedOutBy);
        }
        checkedOutBy = Objects.requireNonNull(editor, "editor");
        lastSeen = clock.instant();
        return board;
    }

    /** Keeps an editor's checkout alive while they are still typing. */
    public synchronized void renew(String editor) {
        requireHolder(editor);
        lastSeen = clock.instant();
    }

    /** Saves the editor's board and unlocks it for everyone else. */
    public synchronized void checkIn(String editor, Board edited) {
        requireHolder(editor);
        board = Objects.requireNonNull(edited, "edited");
        checkedOutBy = null;
    }

    private boolean expired() {
        return clock.instant().isAfter(lastSeen.plus(MAX_IDLE));
    }

    private void requireHolder(String editor) {
        if (!Objects.equals(editor, checkedOutBy)) {
            throw new IllegalStateException(editor + " does not have the board checked out");
        }
    }
}
