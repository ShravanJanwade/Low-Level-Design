package chess.model;

import java.util.Set;

/** The pawn: one square forward, two from its starting rank, and one diagonally forward to capture. */
public final class Pawn extends Piece {
    public Pawn(Color color) {
        super(color, PieceType.PAWN);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        throw new UnsupportedOperationException(
                "Part 1: forward onto empty squares (two from the starting rank), diagonally forward only to capture");
    }
}
