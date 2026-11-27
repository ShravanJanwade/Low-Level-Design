package chess.model;

import java.util.List;

/** The rook: any distance along a rank or a file. */
public final class Rook extends DirectionalPiece {
    public Rook(Color color) {
        super(color, PieceType.ROOK);
    }

    @Override
    protected List<Step> steps() {
        return Step.STRAIGHT;
    }
}
