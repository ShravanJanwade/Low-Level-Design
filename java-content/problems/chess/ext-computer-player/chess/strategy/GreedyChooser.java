package chess.strategy;

import chess.model.Piece;
import chess.model.PieceType;
import chess.service.Game;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;

/**
 * Takes the most valuable piece it can capture. With nothing to take, or on a tie, it plays the
 * first move it finds, scanning squares from a1 to h8 and targets in alphabetical order.
 */
public final class GreedyChooser implements MoveChooser {
    private static final Map<PieceType, Integer> VALUES = Map.of(
            PieceType.PAWN, 1, PieceType.KNIGHT, 3, PieceType.BISHOP, 3,
            PieceType.ROOK, 5, PieceType.QUEEN, 9, PieceType.KING, 0);
    private static final String FILES = "abcdefgh";
    private static final String RANKS = "12345678";

    @Override
    public Move choose(Game game) {
        Move best = null;
        int bestValue = -1;
        for (String from : squaresToMove(game)) {
            for (String to : new TreeSet<>(game.legalMoves(from))) {
                int value = game.pieceAt(to).map(GreedyChooser::value).orElse(0);
                if (value > bestValue) {
                    best = new Move(from, to);
                    bestValue = value;
                }
            }
        }
        if (best == null) {
            throw new IllegalStateException("There is no legal move: the game is over");
        }
        return best;
    }

    /** The squares holding the pieces of the side to move, from a1 to h8. */
    private static List<String> squaresToMove(Game game) {
        List<String> squares = new ArrayList<>();
        for (char file : FILES.toCharArray()) {
            for (char rank : RANKS.toCharArray()) {
                String square = "" + file + rank;
                if (game.pieceAt(square).map(piece -> piece.color() == game.currentTurn()).orElse(false)) {
                    squares.add(square);
                }
            }
        }
        return squares;
    }

    private static int value(Piece piece) {
        return VALUES.get(piece.type());
    }
}
