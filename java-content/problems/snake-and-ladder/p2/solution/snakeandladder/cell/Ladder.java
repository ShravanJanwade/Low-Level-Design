package snakeandladder.cell;

/** A ladder's bottom: a token that lands on it climbs to the top. */
public final class Ladder implements Cell {
    private final int top;

    public Ladder(int top) {
        this.top = top;
    }

    @Override
    public int destination(int landedOn) {
        return top;
    }
}
