package dailygrind.specials;

/** Thrown when an edit started from a version of the board that someone has since replaced. */
public final class StaleBoardException extends RuntimeException {
    public StaleBoardException(long startedFrom, long current) {
        super("edit started from version " + startedFrom + ", but the board is at " + current);
    }
}
