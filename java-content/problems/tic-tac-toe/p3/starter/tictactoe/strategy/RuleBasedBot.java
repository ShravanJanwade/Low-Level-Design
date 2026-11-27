package tictactoe.strategy;

import tictactoe.model.BoardView;
import tictactoe.model.Mark;
import tictactoe.model.Position;

/** A simple bot with one fixed rule: win if it can, else block, else take the center, else the first free cell. */
public final class RuleBasedBot implements MoveStrategy {

    @Override
    public Position chooseMove(BoardView board, Mark mark) {
        throw new UnsupportedOperationException(
                "Part 3: win if you can, else block, else take the center, else the first free cell");
    }
}
