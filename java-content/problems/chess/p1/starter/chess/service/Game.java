package chess.service;

import chess.model.Board;
import chess.model.Color;
import chess.model.Piece;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/** One game at one board: whose turn it is, and moving pieces by their own rules. */
public final class Game {

    /** A game from the standard starting position, with white to move. */
    public Game() {
        throw new UnsupportedOperationException("Part 1: start from Board.standard() with white to move");
    }

    /** A game from any position with exactly one king of each color. The board is copied. */
    public Game(Board board, Color toMove) {
        throw new UnsupportedOperationException(
                "Part 1: copy the board, check for one king of each color, and remember whose turn it is");
    }

    public Color currentTurn() {
        throw new UnsupportedOperationException("Part 1: say whose turn it is");
    }

    public Optional<Piece> pieceAt(String square) {
        throw new UnsupportedOperationException("Part 1: look up the piece on a square such as \"e4\"");
    }

    /** The squares the piece on this square may move to, whoever's turn it is; empty for an empty square. */
    public Set<String> legalMoves(String square) {
        throw new UnsupportedOperationException("Part 1: ask the piece for its targets");
    }

    /** Moves the current player's piece, capturing whatever stands on the target square. */
    public void move(String fromSquare, String toSquare) {
        throw new UnsupportedOperationException(
                "Part 1: check the piece and the target, move it, promote a pawn on the last rank, pass the turn");
    }

    /** The board as eight rows of letters, rank 8 first. */
    public List<String> boardRows() {
        throw new UnsupportedOperationException("Part 1: return the board's rows");
    }
}
