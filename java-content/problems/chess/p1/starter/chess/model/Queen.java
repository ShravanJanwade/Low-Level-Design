package chess.model;

import java.util.Set;

/** The queen: any distance along a rank, a file or a diagonal. */
public final class Queen extends Piece {
    public Queen(Color color) {
        super(color, PieceType.QUEEN);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        throw new UnsupportedOperationException("Part 1: slide like a rook and like a bishop");
    }
}
