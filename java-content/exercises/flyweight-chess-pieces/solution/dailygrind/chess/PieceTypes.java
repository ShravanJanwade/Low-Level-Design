package dailygrind.chess;

import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** The flyweight factory: one shared PieceType for each kind and color, created on the first request. */
public final class PieceTypes {
    private final Map<Color, Map<Kind, PieceType>> cache = new EnumMap<>(Color.class);

    /** Returns the one PieceType for this kind and color, creating it on the first request. */
    public PieceType of(Kind kind, Color color) {
        Objects.requireNonNull(kind, "kind");
        Objects.requireNonNull(color, "color");
        return cache.computeIfAbsent(color, c -> new EnumMap<>(Kind.class))
                .computeIfAbsent(kind, k -> new PieceType(k, color));
    }

    /** How many PieceType objects this factory has created so far. */
    public int size() {
        return cache.values().stream().mapToInt(Map::size).sum();
    }
}
