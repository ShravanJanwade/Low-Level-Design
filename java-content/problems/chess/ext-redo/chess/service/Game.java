package chess.service;

import chess.command.Command;
import chess.command.MoveCommand;
import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import chess.model.Piece;
import chess.model.PieceType;
import chess.model.Position;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/** One game at one board: turns, legal moves, check and mate, and moves that can be undone and redone. */
public final class Game {
    private final Board board;
    private final Deque<PlayedMove> played = new ArrayDeque<>();
    private final Deque<PlayedMove> undone = new ArrayDeque<>(); // newest undo last; a new move clears it
    private Color turn;
    private GameStatus status;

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
        this.status = Rules.statusFor(this.board, turn);
    }

    public Color currentTurn() {
        return turn;
    }

    public Optional<Piece> pieceAt(String square) {
        return board.pieceAt(Position.of(square));
    }

    /** The squares the piece on this square may move to without exposing its own king; empty for an empty square. */
    public Set<String> legalMoves(String square) {
        Position from = Position.of(square);
        if (board.pieceAt(from).isEmpty()) {
            return Set.of();
        }
        return Rules.legalTargets(board, from).stream().map(Position::toString).collect(Collectors.toUnmodifiableSet());
    }

    /** Plays the current player's move as a command, works out the new status and writes the move down. */
    public void move(String fromSquare, String toSquare) {
        Position from = Position.of(fromSquare);
        Position to = Position.of(toSquare);
        if (status.isOver()) {
            throw new IllegalMoveException("The game is over: " + status);
        }
        Piece piece = movablePiece(from);
        if (!Rules.legalTargets(board, from).contains(to)) {
            throw new IllegalMoveException("The " + piece + " on " + from + " cannot move to " + to);
        }
        List<Position> rivals = rivals(piece, from, to);
        MoveCommand command = new MoveCommand(board, from, to);
        command.execute();
        turn = turn.opposite();
        status = Rules.statusFor(board, turn);
        played.addLast(new PlayedMove(command, MoveNotation.of(command, rivals, status)));
        undone.clear();
    }

    /** Takes back the last move: the pieces, the turn and the status return to what they were. */
    public void undo() {
        if (played.isEmpty()) {
            throw new IllegalStateException("There is no move to undo");
        }
        PlayedMove last = played.removeLast();
        last.command().undo();
        undone.addLast(last);
        afterTurnChange();
    }

    /** Plays the last undone move again, notation and all. A new move in between clears what can be redone. */
    public void redo() {
        if (undone.isEmpty()) {
            throw new IllegalStateException("There is no move to redo");
        }
        PlayedMove next = undone.removeLast();
        next.command().execute();
        played.addLast(next);
        afterTurnChange();
    }

    private void afterTurnChange() {
        turn = turn.opposite();
        status = Rules.statusFor(board, turn);
    }

    /** Every move so far in standard algebraic notation, oldest first, such as [e4, e5, Nf3]. */
    public List<String> history() {
        return played.stream().map(PlayedMove::notation).toList();
    }

    /** IN_PROGRESS, CHECK, CHECKMATE or STALEMATE, for the side to move. */
    public GameStatus status() {
        return status;
    }

    /** The side that gave checkmate; empty while the game goes on and after a stalemate. */
    public Optional<Color> winner() {
        return status == GameStatus.CHECKMATE ? Optional.of(turn.opposite()) : Optional.empty();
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

    /** Other squares whose piece of the same kind could also move to {@code to}, for the notation. */
    private List<Position> rivals(Piece piece, Position from, Position to) {
        return board.pieces(piece.color()).entrySet().stream()
                .filter(entry -> !entry.getKey().equals(from) && entry.getValue().type() == piece.type())
                .map(Map.Entry::getKey)
                .filter(square -> Rules.legalTargets(board, square).contains(to))
                .toList();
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

    /** A move that was played, with the notation written when it happened. */
    private record PlayedMove(Command command, String notation) {}
}
