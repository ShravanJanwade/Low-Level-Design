package snakeandladder.cell;

/** A boost carries a token that lands on it a fixed number of cells further forward. */
public final class BoostCell implements Cell {
    private final int steps;

    public BoostCell(int steps) {
        if (steps < 1) {
            throw new IllegalArgumentException("A boost moves at least 1 cell, got " + steps);
        }
        this.steps = steps;
    }

    @Override
    public int destination(int landedOn) {
        return landedOn + steps;
    }
}
