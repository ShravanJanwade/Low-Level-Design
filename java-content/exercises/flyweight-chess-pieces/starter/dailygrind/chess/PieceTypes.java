package dailygrind.chess;

/** The flyweight factory: one shared PieceType for each kind and color. Not written yet. */
public final class PieceTypes {
    /** Returns the one PieceType for this kind and color, creating it on the first request. */
    public PieceType of(Kind kind, Color color) {
        throw new UnsupportedOperationException("Return one shared PieceType per kind and color, and cache it");
    }

    /** How many PieceType objects this factory has created so far. */
    public int size() {
        throw new UnsupportedOperationException("Return how many PieceType objects the cache holds");
    }
}
