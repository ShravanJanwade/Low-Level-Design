package dailygrind.chess;

import java.util.Locale;
import java.util.Objects;

/** What every piece of one kind and color shares: the kind, the color and the sprite. */
public final class PieceType {
    private final Kind kind;
    private final Color color;
    private final byte[] sprite;

    public PieceType(Kind kind, Color color) {
        this.kind = Objects.requireNonNull(kind, "kind");
        this.color = Objects.requireNonNull(color, "color");
        this.sprite = Sprites.load(kind, color);
    }

    public Kind kind() {
        return kind;
    }

    public Color color() {
        return color;
    }

    /** The board letter: upper case for white, lower case for black. */
    public char symbol() {
        return color == Color.WHITE ? kind.letter() : Character.toLowerCase(kind.letter());
    }

    /** The square is extrinsic state: each piece passes its own square in. */
    public String describe(String square) {
        return lowerCase(color) + " " + lowerCase(kind) + " on " + square;
    }

    public int spriteBytes() {
        return sprite.length;
    }

    private static String lowerCase(Enum<?> value) {
        return value.name().toLowerCase(Locale.ROOT);
    }
}
