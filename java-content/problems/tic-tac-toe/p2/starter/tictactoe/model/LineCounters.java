package tictactoe.model;

/** Part 2: counts the marks in every row, column and diagonal, so spotting a win takes O(1) per move. */
public final class LineCounters {

    public LineCounters(int size) {
        throw new UnsupportedOperationException(
                "Part 2: keep one counter per row, one per column, and one for each diagonal");
    }

    /** Adds the mark at a cell and says whether that completes a row, column or diagonal of that mark. */
    public boolean record(int row, int column, Mark mark) {
        throw new UnsupportedOperationException(
                "Part 2: update the counters of the lines through this cell, then check them");
    }
}
