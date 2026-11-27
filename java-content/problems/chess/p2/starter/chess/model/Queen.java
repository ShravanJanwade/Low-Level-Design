package chess.model;

import java.util.List;

/** The queen: any distance along a rank, a file or a diagonal. */
public final class Queen extends DirectionalPiece {
    public Queen(Color color) {
        super(color, PieceType.QUEEN);
    }

    @Override
    protected List<Step> steps() {
        return Step.ALL_AROUND;
    }
}
