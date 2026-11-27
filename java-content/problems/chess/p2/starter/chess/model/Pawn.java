package chess.model;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

/** The pawn: one square forward, two from its starting rank, and one diagonally forward to capture. */
public final class Pawn extends Piece {
    private static final int WHITE_START_RANK = 1;
    private static final int BLACK_START_RANK = 6;

    public Pawn(Color color) {
        super(color, PieceType.PAWN);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        Set<Position> targets = new HashSet<>();
        int forward = color() == Color.WHITE ? 1 : -1;
        Optional<Position> oneAhead = from.offset(0, forward).filter(square -> board.pieceAt(square).isEmpty());
        oneAhead.ifPresent(targets::add);
        if (oneAhead.isPresent() && from.rank() == startRank()) {
            from.offset(0, 2 * forward).filter(square -> board.pieceAt(square).isEmpty()).ifPresent(targets::add);
        }
        from.offset(-1, forward).filter(square -> isEnemyAt(board, square)).ifPresent(targets::add);
        from.offset(1, forward).filter(square -> isEnemyAt(board, square)).ifPresent(targets::add);
        return targets;
    }

    private int startRank() {
        return color() == Color.WHITE ? WHITE_START_RANK : BLACK_START_RANK;
    }
}
