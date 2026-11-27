package chess.model;

import java.util.Set;

/** The rook: any distance along a rank or a file. */
public final class Rook extends Piece {
    public Rook(Color color) {
        super(color, PieceType.ROOK);
    }

    @Override
    public Set<Position> targets(Board board, Position from) {
        throw new UnsupportedOperationException(
                "Part 1: slide along the rank and the file until a piece stops you; an enemy piece may be captured");
    }
}
