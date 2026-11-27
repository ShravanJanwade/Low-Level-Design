package chess.model;

import java.util.Set;

/** The king: one step in any of the eight directions. */
public final class King extends Piece {
    public King(Color color) {
        super(color, PieceType.KING);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        throw new UnsupportedOperationException("Part 1: one step in any direction, onto an empty or enemy square");
    }
}
