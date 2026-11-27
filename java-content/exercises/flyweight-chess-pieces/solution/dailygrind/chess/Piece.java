package dailygrind.chess;

import java.util.Objects;

/** One piece on the board: a shared PieceType plus the one thing that is its own, its square. */
public final class Piece {
    private final PieceType type;
    private final String square;

    public Piece(PieceType type, String square) {
        this.type = Objects.requireNonNull(type, "type");
        this.square = Objects.requireNonNull(square, "square");
    }

    public PieceType type() {
        return type;
    }

    public String square() {
        return square;
    }

    /** A piece is a value: moving it gives a new piece that shares the same PieceType. */
    public Piece movedTo(String target) {
        return new Piece(type, target);
    }

    public String describe() {
        return type.describe(square);
    }
}
