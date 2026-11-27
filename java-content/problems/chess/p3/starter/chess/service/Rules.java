package chess.service;

import chess.model.Board;
import chess.model.Color;
import chess.model.Piece;
import chess.model.PieceType;
import chess.model.Position;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** The rules that look at the whole board: check, and which moves keep a side's own king safe. */
final class Rules {

    private Rules() {}

    /** The squares the piece on {@code from} may move to without leaving its own king in check. */
    static Set<Position> legalTargets(Board board, Position from) {
        Piece piece = board.pieceAt(from).orElseThrow(() -> new IllegalArgumentException("No piece on " + from));
        Set<Position> legal = new HashSet<>();
        for (Position to : piece.targets(board, from)) {
            if (!leavesKingInCheck(board, from, to)) {
                legal.add(to);
            }
        }
        return legal;
    }

    /** True when some enemy piece could move to the square where this side's king stands. */
    static boolean isInCheck(Board board, Color side) {
        Position king = kingSquare(board, side);
        for (Map.Entry<Position, Piece> enemy : board.pieces(side.opposite()).entrySet()) {
            if (enemy.getValue().targets(board, enemy.getKey()).contains(king)) {
                return true;
            }
        }
        return false;
    }

    /** CHECKMATE or STALEMATE when the side to move has no legal move, else CHECK or IN_PROGRESS. */
    static GameStatus statusFor(Board board, Color toMove) {
        boolean inCheck = isInCheck(board, toMove);
        if (hasLegalMove(board, toMove)) {
            return inCheck ? GameStatus.CHECK : GameStatus.IN_PROGRESS;
        }
        return inCheck ? GameStatus.CHECKMATE : GameStatus.STALEMATE;
    }

    private static boolean hasLegalMove(Board board, Color side) {
        for (Position from : board.pieces(side).keySet()) {
            if (!legalTargets(board, from).isEmpty()) {
                return true;
            }
        }
        return false;
    }

    /** Plays the move on a copy and looks at the mover's king; a promotion would block the same lines. */
    private static boolean leavesKingInCheck(Board board, Position from, Position to) {
        Board trial = board.copy();
        Piece piece = trial.remove(from).orElseThrow();
        trial.place(to, piece);
        return isInCheck(trial, piece.color());
    }

    private static Position kingSquare(Board board, Color side) {
        return board.pieces(side).entrySet().stream()
                .filter(entry -> entry.getValue().type() == PieceType.KING)
                .map(Map.Entry::getKey)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("There is no " + side + " king on the board"));
    }
}
