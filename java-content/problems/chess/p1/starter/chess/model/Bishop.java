package chess.model;

import java.util.Set;

/** The bishop: any distance along a diagonal. */
public final class Bishop extends Piece {
    public Bishop(Color color) {
        super(color, PieceType.BISHOP);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        throw new UnsupportedOperationException("Part 1: slide along the four diagonals until a piece stops you");
    }
}
