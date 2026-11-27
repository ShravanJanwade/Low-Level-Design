package snakeandladder.cell;

/** A snake's head: a token that lands on it slides down to the tail. */
public final class Snake implements Cell {
    private final int tail;

    public Snake(int tail) {
        this.tail = tail;
    }

    @Override
    public int destination(int landedOn) {
        return tail;
    }
}
