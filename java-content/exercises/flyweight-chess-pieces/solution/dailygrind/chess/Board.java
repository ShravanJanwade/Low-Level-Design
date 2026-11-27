package dailygrind.chess;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

/** A chess board: the pieces of one game, keyed by square, such as "e2". */
public final class Board {
    private static final List<Kind> BACK_RANK = List.of(
            Kind.ROOK, Kind.KNIGHT, Kind.BISHOP, Kind.QUEEN, Kind.KING, Kind.BISHOP, Kind.KNIGHT, Kind.ROOK);
    private static final String FILES = "abcdefgh";

    private final Map<String, Piece> pieces = new TreeMap<>();

    private Board() {}

    /** The 32 pieces of a new game, sharing the 12 piece types one factory hands out. */
    public static Board standard() {
        PieceTypes types = new PieceTypes();
        Board board = new Board();
        for (int i = 0; i < FILES.length(); i++) {
            char file = FILES.charAt(i);
            board.place(new Piece(types.of(BACK_RANK.get(i), Color.WHITE), file + "1"));
            board.place(new Piece(types.of(Kind.PAWN, Color.WHITE), file + "2"));
            board.place(new Piece(types.of(Kind.PAWN, Color.BLACK), file + "7"));
            board.place(new Piece(types.of(BACK_RANK.get(i), Color.BLACK), file + "8"));
        }
        return board;
    }

    public Optional<Piece> at(String square) {
        return Optional.ofNullable(pieces.get(square));
    }

    public List<Piece> pieces() {
        return List.copyOf(pieces.values());
    }

    /** Moves the piece on one square to another, replacing anything already there. */
    public void move(String from, String to) {
        Piece piece = pieces.remove(from);
        if (piece == null) {
            throw new IllegalArgumentException("No piece on " + from);
        }
        place(piece.movedTo(to));
    }

    /** Eight lines of text, from rank 8 down to rank 1. A dot marks an empty square. */
    public String render() {
        StringBuilder out = new StringBuilder();
        for (int rank = 8; rank >= 1; rank--) {
            for (int i = 0; i < FILES.length(); i++) {
                Piece piece = pieces.get(FILES.charAt(i) + String.valueOf(rank));
                out.append(piece == null ? '.' : piece.type().symbol());
            }
            if (rank > 1) {
                out.append('\n');
            }
        }
        return out.toString();
    }

    private void place(Piece piece) {
        pieces.put(piece.square(), piece);
    }
}
