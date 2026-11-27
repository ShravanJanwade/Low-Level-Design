package dailygrind.chess;

import java.util.Arrays;

/** Loads piece pictures. Each call reads the picture again and returns a new 4,096-byte array. */
public final class Sprites {
    /** One piece picture: 64 by 64 pixels at one byte per pixel. */
    public static final int SPRITE_BYTES = 4_096;

    private Sprites() {}

    public static byte[] load(Kind kind, Color color) {
        byte[] sprite = new byte[SPRITE_BYTES];
        Arrays.fill(sprite, (byte) (kind.ordinal() * 2 + color.ordinal()));
        return sprite;
    }
}
