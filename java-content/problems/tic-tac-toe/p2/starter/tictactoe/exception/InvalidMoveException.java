package tictactoe.exception;

/** Thrown for a move the rules do not allow: off the board, on a taken cell, or after the game is over. */
public final class InvalidMoveException extends RuntimeException {
    public InvalidMoveException(String message) {
        super(message);
    }
}
