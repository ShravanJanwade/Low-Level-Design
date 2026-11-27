package chess.model;

import java.util.Set;

/** The knight: one L-shaped jump, over any pieces in between. */
public final class Knight extends Piece {
    public Knight(Color color) {
        super(color, PieceType.KNIGHT);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        throw new UnsupportedOperationException("Part 1: the eight L-shaped jumps, onto an empty or enemy square");
    }
}
