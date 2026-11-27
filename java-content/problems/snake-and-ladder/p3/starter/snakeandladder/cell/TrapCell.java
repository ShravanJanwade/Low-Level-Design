package snakeandladder.cell;

/** Part 3: a trap sends a token that lands on it all the way back to the start. */
public final class TrapCell implements Cell {

    @Override
    public int destination(int landedOn) {
        throw new UnsupportedOperationException("Part 3: send the token back to cell 0");
    }
}
