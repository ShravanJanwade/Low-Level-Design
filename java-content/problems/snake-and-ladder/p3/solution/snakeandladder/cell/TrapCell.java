package snakeandladder.cell;

/** A trap sends a token that lands on it all the way back to the start. */
public final class TrapCell implements Cell {
    private static final int START = 0;

    @Override
    public int destination(int landedOn) {
        return START;
    }
}
