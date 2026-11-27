package chess.service;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import chess.model.Piece;
import chess.model.PieceType;
import chess.model.Position;
import chess.model.Queen;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/** One game at one board: whose turn it is, and moving pieces by their own rules. */
public final class Game {
    private final Board board;
    private Color turn;

    /** A game from the standard starting position, with white to move. */
    public Game() {
        this(Board.standard(), Color.WHITE);
    }

    /** A game from any position with exactly one king of each color. The board is copied. */
    public Game(Board board, Color toMove) {
        this.board = Objects.requireNonNull(board, "board").copy();
        this.turn = Objects.requireNonNull(toMove, "toMove");
        for (Color color : Color.values()) {
            requireOneKing(color);
        }
    }

    public Color currentTurn() {
        return turn;
    }

    public Optional<Piece> pieceAt(String square) {
        return board.pieceAt(Position.of(square));
    }

    /** The squares the piece on this square may move to, whoever's turn it is; empty for an empty square. */
    public Set<String> legalMoves(String square) {
        Position from = Position.of(square);
        return board.pieceAt(from)
                .map(piece -> piece.targets(board, from))
                .orElse(Set.of())
                .stream()
                .map(Position::toString)
                .collect(Collectors.toUnmodifiableSet());
    }

    /** Moves the current player's piece, capturing whatever stands on the target square. */
    public void move(String fromSquare, String toSquare) {
        Position from = Position.of(fromSquare);
        Position to = Position.of(toSquare);
        Piece piece = movablePiece(from);
        if (!piece.targets(board, from).contains(to)) {
            throw new IllegalMoveException("The " + piece + " on " + from + " cannot move to " + to);
        }
        board.remove(from);
        board.place(to, promotes(piece, to) ? new Queen(piece.color()) : piece);
        turn = turn.opposite();
    }

    /** Part 2: IN_PROGRESS, CHECK, CHECKMATE or STALEMATE, for the side to move. */
    public GameStatus status() {
        throw new UnsupportedOperationException("Part 2: work out check, checkmate and stalemate for the side to move");
    }

    /** Part 2: the side that gave checkmate; empty while the game goes on and after a stalemate. */
    public Optional<Color> winner() {
        throw new UnsupportedOperationException("Part 2: name the winner once one side is checkmated");
    }

    /** The board as eight rows of letters, rank 8 first. */
    public List<String> boardRows() {
        return board.rows();
    }

    private Piece movablePiece(Position from) {
        Piece piece = board.pieceAt(from)
                .orElseThrow(() -> new IllegalMoveException("There is no piece on " + from));
        if (piece.color() != turn) {
            throw new IllegalMoveException(from + " holds a " + piece + ", but it is " + name(turn) + "'s turn");
        }
        return piece;
    }

    /** A pawn that reaches the far rank becomes a queen; no other choice is offered. */
    private static boolean promotes(Piece piece, Position to) {
        return piece.type() == PieceType.PAWN && (to.rank() == 0 || to.rank() == Board.SIZE - 1);
    }

    private void requireOneKing(Color color) {
        long kings = board.pieces(color).values().stream().filter(piece -> piece.type() == PieceType.KING).count();
        if (kings != 1) {
            throw new IllegalArgumentException("A position needs exactly one " + name(color) + " king, found " + kings);
        }
    }

    private static String name(Color color) {
        return color.name().toLowerCase(Locale.ROOT);
    }
}
