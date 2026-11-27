package tictactoe.model;

import java.util.Optional;

/** What a strategy may see of the board: its size, each cell, and whether a move would win. Leave this file as it is. */
public interface BoardView {
    int size();

    /** The mark in a cell, or empty for a free cell. */
    Optional<Mark> markAt(Position position);

    /** True when the cell is on the board and free. */
    boolean isFree(Position position);

    /** True when placing the mark in this free cell would complete one of the cell's lines. */
    boolean wouldWin(Position position, Mark mark);
}
