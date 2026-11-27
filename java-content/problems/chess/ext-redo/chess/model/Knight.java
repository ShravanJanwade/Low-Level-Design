package chess.model;

import java.util.List;

/** The knight: one L-shaped jump, over any pieces in between. */
public final class Knight extends DirectionalPiece {
    public Knight(Color color) {
        super(color, PieceType.KNIGHT);
    }

    @Override
    protected List<Step> steps() {
        return Step.KNIGHT_JUMPS;
    }

    @Override
    protected int maxSteps() {
        return 1;
    }
}
