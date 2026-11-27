package chess.service;

import chess.command.MoveCommand;
import chess.model.PieceType;
import chess.model.Position;
import java.util.List;

/** Writes a move in standard algebraic notation, such as e4, Nbd2, exd5, a8=Q+ or Qxf7#. */
final class MoveNotation {

    private MoveNotation() {}

    /**
     * The move as written once it has been played. {@code rivals} are the other squares whose piece
     * of the same kind and color could also have moved to the target.
     */
    static String of(MoveCommand move, List<Position> rivals, GameStatus after) {
        StringBuilder san = new StringBuilder();
        boolean capture = move.captured().isPresent();
        PieceType type = move.moved().type();
        if (type != PieceType.PAWN) {
            san.append(type.letter()).append(disambiguation(move.from(), rivals));
        } else if (capture) {
            san.append(file(move.from()));
        }
        if (capture) {
            san.append('x');
        }
        san.append(move.to());
        if (move.promotes()) {
            san.append('=').append(PieceType.QUEEN.letter());
        }
        return san.append(suffix(after)).toString();
    }

    /** Nothing, the file, the rank or the whole square: just enough to tell the piece from its rivals. */
    private static String disambiguation(Position from, List<Position> rivals) {
        if (rivals.isEmpty()) {
            return "";
        }
        if (rivals.stream().noneMatch(rival -> rival.file() == from.file())) {
            return file(from);
        }
        if (rivals.stream().noneMatch(rival -> rival.rank() == from.rank())) {
            return from.toString().substring(1);
        }
        return from.toString();
    }

    private static String file(Position square) {
        return square.toString().substring(0, 1);
    }

    private static String suffix(GameStatus after) {
        return switch (after) {
            case CHECKMATE -> "#";
            case CHECK -> "+";
            default -> "";
        };
    }
}
