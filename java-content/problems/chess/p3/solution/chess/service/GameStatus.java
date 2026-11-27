package chess.service;

/** Where the game stands for the side to move. */
public enum GameStatus {
    /** Not in check, with at least one legal move. */
    IN_PROGRESS,
    /** In check, with at least one move that gets out of it. */
    CHECK,
    /** In check with no legal move: the other side has won. */
    CHECKMATE,
    /** Not in check, but with no legal move: the game is drawn. */
    STALEMATE;

    /** True once the game has ended. */
    public boolean isOver() {
        return this == CHECKMATE || this == STALEMATE;
    }
}
