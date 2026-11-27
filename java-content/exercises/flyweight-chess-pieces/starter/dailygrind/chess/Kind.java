package dailygrind.chess;

/** The six kinds of chess piece, each with the letter it uses in board notation. */
public enum Kind {
    KING('K'),
    QUEEN('Q'),
    ROOK('R'),
    BISHOP('B'),
    KNIGHT('N'),
    PAWN('P');

    private final char letter;

    Kind(char letter) {
        this.letter = letter;
    }

    public char letter() {
        return letter;
    }
}
