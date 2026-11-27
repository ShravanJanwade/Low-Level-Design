package tictactoe.model;

import java.util.Objects;
import java.util.Optional;
import tictactoe.exception.InvalidMoveException;

/** A size-by-size grid where winLength marks in a line win: full lines use the counters, shorter runs a local walk. */
public final class Board implements BoardView {
    private static final int[][] DIRECTIONS = {{0, 1}, {1, 0}, {1, 1}, {1, -1}}; // row, column, two diagonals

    private final int size;
    private final int winLength;
    private final Mark[][] cells;
    private final LineCounters counters;
    private int filled;

    public Board(int size) {
        this(size, size);
    }

    /** A board where winLength marks in a row, column or diagonal win, such as five in a row on 15x15. */
    public Board(int size, int winLength) {
        if (size < 3) {
            throw new IllegalArgumentException("A board needs at least 3 rows, got " + size);
        }
        if (winLength < 3 || winLength > size) {
            throw new IllegalArgumentException("A win needs 3 to " + size + " in a row, got " + winLength);
        }
        this.size = size;
        this.winLength = winLength;
        this.cells = new Mark[size][size];
        this.counters = new LineCounters(size);
    }

    /** Puts the mark in the cell and says whether it completed a line. Refuses a cell off the board or taken. */
    public boolean place(int row, int column, Mark mark) {
        Objects.requireNonNull(mark, "mark");
        if (!isOnBoard(row, column)) {
            throw new InvalidMoveException("Cell " + row + "," + column + " is off the board");
        }
        if (cells[row][column] != null) {
            throw new InvalidMoveException("Cell " + row + "," + column + " is already taken");
        }
        cells[row][column] = mark;
        filled++;
        boolean fullLine = counters.record(row, column, mark);
        return winLength == size ? fullLine : longestRunThrough(row, column, mark) >= winLength;
    }

    /** Empties a taken cell and takes its mark back out of the line counters. */
    public void clear(int row, int column) {
        Mark mark = markAt(row, column).orElseThrow(() -> new IllegalStateException("Cell " + row + "," + column + " is already empty"));
        cells[row][column] = null;
        filled--;
        counters.unrecord(row, column, mark);
    }

    /** The mark in a cell, or empty for a free cell. */
    public Optional<Mark> markAt(int row, int column) {
        if (!isOnBoard(row, column)) {
            throw new IllegalArgumentException("Cell " + row + "," + column + " is off the board");
        }
        return Optional.ofNullable(cells[row][column]);
    }

    @Override
    public Optional<Mark> markAt(Position position) {
        return markAt(position.row(), position.column());
    }

    @Override
    public boolean isFree(Position position) {
        return isOnBoard(position.row(), position.column()) && cells[position.row()][position.column()] == null;
    }

    @Override
    public boolean wouldWin(Position position, Mark mark) {
        if (!isFree(position)) {
            return false;
        }
        if (winLength == size) {
            return counters.wouldComplete(position.row(), position.column(), mark);
        }
        return longestRunThrough(position.row(), position.column(), mark) >= winLength;
    }

    /** The longest run of the mark through this cell, counting the cell itself. Costs O(winLength), not O(size). */
    private int longestRunThrough(int row, int column, Mark mark) {
        int longest = 0;
        for (int[] direction : DIRECTIONS) {
            int run = 1
                    + countFrom(row, column, direction[0], direction[1], mark)
                    + countFrom(row, column, -direction[0], -direction[1], mark);
            longest = Math.max(longest, run);
        }
        return longest;
    }

    /** How many of the mark sit next to the cell in one direction, stopping once a win is certain. */
    private int countFrom(int row, int column, int rowStep, int columnStep, Mark mark) {
        int count = 0;
        int r = row + rowStep;
        int c = column + columnStep;
        while (count < winLength - 1 && isOnBoard(r, c) && cells[r][c] == mark) {
            count++;
            r += rowStep;
            c += columnStep;
        }
        return count;
    }

    @Override
    public int size() {
        return size;
    }

    public boolean isFull() {
        return filled == size * size;
    }

    private boolean isOnBoard(int row, int column) {
        return row >= 0 && row < size && column >= 0 && column < size;
    }
}
