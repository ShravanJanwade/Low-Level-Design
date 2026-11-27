package tictactoe.model;

/** A cell on the board, by row and column, both counted from 0. Leave this file as it is. */
public record Position(int row, int column) {
    public Position {
        if (row < 0 || column < 0) {
            throw new IllegalArgumentException("Rows and columns start at 0, got " + row + "," + column);
        }
    }
}
