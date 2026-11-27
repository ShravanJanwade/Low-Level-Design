package tictactoe.model;

/** Counts the marks in every row, column and diagonal, so spotting a win takes O(1) per move. */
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
        requireOnBoard(row, column);
        int step = step(mark);
        rows[row] += step;
        columns[column] += step;
        if (row == column) {
            diagonal += step;
        }
        if (row + column == size - 1) {
            antiDiagonal += step;
        }
        int full = step * size;
        return rows[row] == full
                || columns[column] == full
                || (row == column && diagonal == full)
                || (row + column == size - 1 && antiDiagonal == full);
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
