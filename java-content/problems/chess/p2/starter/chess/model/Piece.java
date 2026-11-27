package chess.model;

import java.util.Locale;
import java.util.Objects;
import java.util.Set;

/**
 * A chess piece: its color, its kind and the squares its movement rule reaches. A piece never
 * knows its own square, so one piece object can stand on many squares at once.
 */
public abstract class Piece {
    private final Color color;
    private final PieceType type;

    protected Piece(Color color, PieceType type) {
        this.color = Objects.requireNonNull(color, "color");
        this.type = Objects.requireNonNull(type, "type");
    }

    public final Color color() {
        return color;
    }

    public final PieceType type() {
        return type;
    }

    /** Every square this piece could move to from {@code from} by its own rule, ignoring check. */
    public abstract Set<Position> targets(Board board, Position from);

    /** The piece's letter on a board diagram: upper case for white, lower case for black. */
    public final char symbol() {
        return color == Color.WHITE ? type.letter() : Character.toLowerCase(type.letter());
    }

    /** True when the square holds a piece of the other color, which this piece may capture. */
    protected final boolean isEnemyAt(Board board, Position square) {
        return board.pieceAt(square).map(piece -> piece.color != color).orElse(false);
    }

    @Override
    public final String toString() {
        return color.name().toLowerCase(Locale.ROOT) + " " + type.name().toLowerCase(Locale.ROOT);
    }
}
