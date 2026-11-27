package chess.model;

import java.util.List;

/** The bishop: any distance along a diagonal. */
public final class Bishop extends DirectionalPiece {
    public Bishop(Color color) {
        super(color, PieceType.BISHOP);
    }

    @Override
    protected List<Step> steps() {
        return Step.DIAGONAL;
    }
}
