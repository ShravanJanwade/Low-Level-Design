package chess.model;

/** The six kinds of piece, each with the letter it has in notation and on a board diagram. */
public enum PieceType {
    KING('K'),
    QUEEN('Q'),
    ROOK('R'),
    BISHOP('B'),
    KNIGHT('N'),
    PAWN('P');

    private final char letter;

    PieceType(char letter) {
        this.letter = letter;
    }

    /** The upper-case letter for this kind of piece, such as N for a knight. */
    public char letter() {
        return letter;
    }
}
