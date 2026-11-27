package chess.exception;

/** Thrown when a move breaks the rules: no piece to move, the wrong player's piece, or a square it cannot reach. */
public final class IllegalMoveException extends RuntimeException {
    public IllegalMoveException(String message) {
        super(message);
    }
}
