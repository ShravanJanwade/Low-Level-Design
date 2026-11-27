package snakeandladder.cell;

/** Part 3: a boost carries a token that lands on it a fixed number of cells further forward. */
public final class BoostCell implements Cell {

    public BoostCell(int steps) {
        throw new UnsupportedOperationException("Part 3: keep the number of steps; refuse fewer than 1");
    }

    @Override
    public int destination(int landedOn) {
        throw new UnsupportedOperationException("Part 3: move the token forward by the steps");
    }
}
