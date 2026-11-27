package tictactoe.model;

import java.util.Objects;
import java.util.Optional;
import tictactoe.exception.InvalidMoveException;

/** The 3x3 grid: which mark, if any, sits in each cell. */
public final class Board {
    private static final int SIZE = 3;

    private final Mark[][] cells = new Mark[SIZE][SIZE];
    private int filled;

    /** Puts the mark in the cell, refusing a cell off the board or one already taken. */
    public void place(int row, int column, Mark mark) {
        Objects.requireNonNull(mark, "mark");
        if (!isOnBoard(row, column)) {
            throw new InvalidMoveException("Cell " + row + "," + column + " is off the board");
        }
        if (cells[row][column] != null) {
            throw new InvalidMoveException("Cell " + row + "," + column + " is already taken");
        }
        cells[row][column] = mark;
        filled++;
    }

    /** The mark in a cell, or empty for a free cell. */
    public Optional<Mark> markAt(int row, int column) {
        if (!isOnBoard(row, column)) {
            throw new IllegalArgumentException("Cell " + row + "," + column + " is off the board");
        }
        return Optional.ofNullable(cells[row][column]);
    }

    public boolean isFull() {
        return filled == SIZE * SIZE;
    }

    /** Whether the mark fills a whole row, column or diagonal: eight lines to check on a 3x3 board. */
    public boolean hasLine(Mark mark) {
        for (int i = 0; i < SIZE; i++) {
            if (fills(mark, i, 0, 0, 1) || fills(mark, 0, i, 1, 0)) {
                return true;
            }
        }
        return fills(mark, 0, 0, 1, 1) || fills(mark, 0, SIZE - 1, 1, -1);
    }

    private boolean fills(Mark mark, int row, int column, int rowStep, int columnStep) {
        for (int i = 0; i < SIZE; i++) {
            if (cells[row + i * rowStep][column + i * columnStep] != mark) {
                return false;
            }
        }
        return true;
    }

    private boolean isOnBoard(int row, int column) {
        return row >= 0 && row < SIZE && column >= 0 && column < SIZE;
    }
}
