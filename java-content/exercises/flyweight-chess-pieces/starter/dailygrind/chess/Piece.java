package dailygrind.chess;

import java.util.Objects;

/** One piece on the board. Today every piece loads and keeps its own copy of its sprite. */
public final class Piece {
    private final Kind kind;
    private final Color color;
    private final byte[] sprite;
    private final String square;

    public Piece(Kind kind, Color color, String square) {
        this.kind = Objects.requireNonNull(kind, "kind");
        this.color = Objects.requireNonNull(color, "color");
        this.sprite = Sprites.load(kind, color);
        this.square = Objects.requireNonNull(square, "square");
    }

    /** Builds a fresh PieceType on every call, so nothing is shared yet. */
    public PieceType type() {
        return new PieceType(kind, color);
    }

    public String square() {
        return square;
    }

    /** A piece is a value: moving it gives a new piece on the target square. */
    public Piece movedTo(String target) {
        return new Piece(kind, color, target);
    }

    public String describe() {
        return type().describe(square);
    }
}
