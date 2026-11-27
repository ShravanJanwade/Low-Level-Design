package chess.command;

import chess.model.Board;
import chess.model.Piece;
import chess.model.PieceType;
import chess.model.Position;
import chess.model.Queen;
import java.util.Objects;
import java.util.Optional;

/**
 * One move as an object. It reads the board when it is made, so execute can move, capture and
 * promote, and undo can put every piece back where it stood.
 */
public final class MoveCommand implements Command {
    private final Board board;
    private final Position from;
    private final Position to;
    private final Piece moved;
    private final Piece captured; // null when the target square was empty
    private final boolean promotion;

    public MoveCommand(Board board, Position from, Position to) {
        this.board = Objects.requireNonNull(board, "board");
        this.from = Objects.requireNonNull(from, "from");
        this.to = Objects.requireNonNull(to, "to");
        this.moved = board.pieceAt(from)
                .orElseThrow(() -> new IllegalArgumentException("There is no piece on " + from));
        this.captured = board.pieceAt(to).orElse(null);
        this.promotion = moved.type() == PieceType.PAWN && (to.rank() == 0 || to.rank() == Board.SIZE - 1);
    }

    /** Moves the piece, removing any captured piece; a pawn on the far rank becomes a queen. */
    @Override
    public void execute() {
        board.remove(from);
        board.place(to, promotion ? new Queen(moved.color()) : moved);
    }

    /** Puts the moved piece back on its square, and the captured piece, if any, back on the target. */
    @Override
    public void undo() {
        board.place(from, moved);
        if (captured == null) {
            board.remove(to);
        } else {
            board.place(to, captured);
        }
    }

    public Position from() {
        return from;
    }

    public Position to() {
        return to;
    }

    /** The piece that left {@code from}: the pawn, even when it promoted. */
    public Piece moved() {
        return moved;
    }

    public Optional<Piece> captured() {
        return Optional.ofNullable(captured);
    }

    public boolean promotes() {
        return promotion;
    }
}
