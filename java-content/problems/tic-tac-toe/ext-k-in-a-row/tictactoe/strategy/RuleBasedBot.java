package tictactoe.strategy;

import java.util.Optional;
import java.util.function.Predicate;
import tictactoe.model.BoardView;
import tictactoe.model.Mark;
import tictactoe.model.Position;

/** A simple bot with one fixed rule: win if it can, else block, else take the center, else the first free cell. */
public final class RuleBasedBot implements MoveStrategy {

    @Override
    public Position chooseMove(BoardView board, Mark mark) {
        return firstFreeCell(board, cell -> board.wouldWin(cell, mark))
                .or(() -> firstFreeCell(board, cell -> board.wouldWin(cell, mark.opponent())))
                .or(() -> center(board))
                .or(() -> firstFreeCell(board, cell -> true))
                .orElseThrow(() -> new IllegalStateException("The board is full"));
    }

    /** Scans row by row, so the choice never depends on anything but the board. */
    private static Optional<Position> firstFreeCell(BoardView board, Predicate<Position> rule) {
        for (int row = 0; row < board.size(); row++) {
            for (int column = 0; column < board.size(); column++) {
                Position cell = new Position(row, column);
                if (board.isFree(cell) && rule.test(cell)) {
                    return Optional.of(cell);
                }
            }
        }
        return Optional.empty();
    }

    /** The middle cell of an odd-sized board, if it is free. An even-sized board has no single center. */
    private static Optional<Position> center(BoardView board) {
        if (board.size() % 2 == 0) {
            return Optional.empty();
        }
        Position middle = new Position(board.size() / 2, board.size() / 2);
        return board.isFree(middle) ? Optional.of(middle) : Optional.empty();
    }
}
