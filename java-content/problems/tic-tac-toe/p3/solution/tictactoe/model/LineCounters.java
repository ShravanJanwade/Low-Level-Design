package tictactoe.model;

/** Counts the marks in every row, column and diagonal, so spotting a win, or taking a move back, takes O(1). */
public final class LineCounters {
    private final int size;
    private final int[] rows; // X adds 1 and O takes 1 away, so a count of size or -size is a full line
    private final int[] columns;
    private int diagonal;
    private int antiDiagonal;

    public LineCounters(int size) {
        if (size < 1) {
            throw new IllegalArgumentException("A board needs at least one row, got " + size);
        }
        this.size = size;
        this.rows = new int[size];
        this.columns = new int[size];
    }

    /** Adds the mark at a cell and says whether that completes a row, column or diagonal of that mark. */
    public boolean record(int row, int column, Mark mark) {
        add(row, column, step(mark));
        return isFull(row, column, step(mark) * size, 0);
    }

    /** Takes a recorded mark back out of its lines, as if it had never been placed. */
    public void unrecord(int row, int column, Mark mark) {
        add(row, column, -step(mark));
    }

    /** Whether recording the mark at this cell would complete a line, without recording it. */
    public boolean wouldComplete(int row, int column, Mark mark) {
        requireOnBoard(row, column);
        return isFull(row, column, step(mark) * size, step(mark));
    }

    private void add(int row, int column, int step) {
        requireOnBoard(row, column);
        rows[row] += step;
        columns[column] += step;
        if (row == column) {
            diagonal += step;
        }
        if (row + column == size - 1) {
            antiDiagonal += step;
        }
    }

    /** Whether a line through the cell would reach the full count after adding extra to it. */
    private boolean isFull(int row, int column, int full, int extra) {
        return rows[row] + extra == full
                || columns[column] + extra == full
                || (row == column && diagonal + extra == full)
                || (row + column == size - 1 && antiDiagonal + extra == full);
    }

    private static int step(Mark mark) {
        return mark == Mark.X ? 1 : -1;
    }

    private void requireOnBoard(int row, int column) {
        if (row < 0 || row >= size || column < 0 || column >= size) {
            throw new IllegalArgumentException("Cell " + row + "," + column + " is off a " + size + "x" + size + " board");
        }
    }
}
