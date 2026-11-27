package tictactoe.model;

import java.util.Objects;
import java.util.Optional;
import tictactoe.exception.InvalidMoveException;

/** A size-by-size grid: which mark, if any, sits in each cell, with line counters that spot a win as it happens. */
public final class Board {
    private final int size;
    private final Mark[][] cells;
    private final LineCounters counters;
    private int filled;

    public Board(int size) {
        if (size < 3) {
            throw new IllegalArgumentException("A board needs at least 3 rows, got " + size);
        }
        this.size = size;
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
        return counters.record(row, column, mark);
    }

    /** The mark in a cell, or empty for a free cell. */
    public Optional<Mark> markAt(int row, int column) {
        if (!isOnBoard(row, column)) {
            throw new IllegalArgumentException("Cell " + row + "," + column + " is off the board");
        }
        return Optional.ofNullable(cells[row][column]);
    }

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
