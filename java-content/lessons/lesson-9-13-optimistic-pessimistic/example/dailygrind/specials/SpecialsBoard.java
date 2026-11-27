package dailygrind.specials;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.UnaryOperator;

/** The specials board, edited optimistically: nothing is locked; each save checks the version. */
public final class SpecialsBoard {
    private final AtomicReference<Board> current;

    public SpecialsBoard(Board first) {
        this.current = new AtomicReference<>(Objects.requireNonNull(first, "first"));
    }

    /** The latest board. Boards are immutable, so readers never wait and never see half an edit. */
    public Board current() {
        return current.get();
    }

    /** Saves an edit made while looking at expectedVersion; throws if anyone saved since then. */
    public Board save(long expectedVersion, UnaryOperator<Board> edit) {
        Board seen = current.get();
        if (seen.version() != expectedVersion) {
            throw new StaleBoardException(expectedVersion, seen.version());
        }
        Board next = edit.apply(seen);
        if (!current.compareAndSet(seen, next)) {
            throw new StaleBoardException(expectedVersion, current.get().version());
        }
        return next;
    }

    /** Applies an automatic change, re-reading and retrying until no one saves in between. */
    public Board update(UnaryOperator<Board> change) {
        while (true) {
            Board seen = current.get();
            Board next = change.apply(seen);
            if (current.compareAndSet(seen, next)) {
                return next;
            }
        }
    }
}
