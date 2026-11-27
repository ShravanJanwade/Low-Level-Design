package chess.model;

import java.util.List;

/** The king: one step in any of the eight directions. */
public final class King extends DirectionalPiece {
    public King(Color color) {
        super(color, PieceType.KING);
    }

    @Override
    protected List<Step> steps() {
        return Step.ALL_AROUND;
    }

    @Override
    protected int maxSteps() {
        return 1;
    }
}
