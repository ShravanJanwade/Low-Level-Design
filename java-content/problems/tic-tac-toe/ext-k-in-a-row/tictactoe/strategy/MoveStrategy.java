package tictactoe.strategy;

import tictactoe.model.BoardView;
import tictactoe.model.Mark;
import tictactoe.model.Position;

/** Chooses a move for a player. A bot is one strategy; a test can pass a lambda. Leave this file as it is. */
public interface MoveStrategy {
    /** A free cell for the mark to play next. */
    Position chooseMove(BoardView board, Mark mark);
}
