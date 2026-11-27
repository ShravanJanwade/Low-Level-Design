package chess.model;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * A piece that repeats fixed steps, such as a rook's straight lines or a knight's jumps, until the
 * edge of the board, another piece or its step limit stops it.
 */
public abstract class DirectionalPiece extends Piece {

    protected DirectionalPiece(Color color, PieceType type) {
        super(color, type);
    }

    /** Template method: walks every step this piece names; subclasses say only which steps and how far. */
    @Override
    public final Set<Position> targets(Board board, Position from) {
        Set<Position> targets = new HashSet<>();
        for (Step step : steps()) {
            walk(board, from, step, targets);
        }
        return targets;
    }

    /** The steps this piece may repeat, such as one file right and two ranks up. */
    protected abstract List<Step> steps();

    /** How many times one step may repeat in a single move: across the whole board unless overridden. */
    protected int maxSteps() {
        return Board.SIZE - 1;
    }

    private void walk(Board board, Position from, Step step, Set<Position> targets) {
        Optional<Position> next = from.offset(step.files(), step.ranks());
        for (int taken = 1; next.isPresent() && taken <= maxSteps(); taken++) {
            Position square = next.get();
            if (board.pieceAt(square).isPresent()) {
                if (isEnemyAt(board, square)) {
                    targets.add(square);
                }
                return;
            }
            targets.add(square);
            next = square.offset(step.files(), step.ranks());
        }
    }
}
