package chess.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * The 64 squares and the piece on each. A position is written as eight rows of letters, rank 8
 * first: K Q R B N P for white, k q r b n p for black, and a dot for an empty square.
 */
public final class Board {
    public static final int SIZE = 8;
    private static final char EMPTY = '.';
    private static final List<String> STANDARD = List.of(
            "rnbqkbnr", "pppppppp", "........", "........", "........", "........", "PPPPPPPP", "RNBQKBNR");

    private final Piece[][] squares = new Piece[SIZE][SIZE];

    /** The standard starting position. */
    public static Board standard() {
        return parse(STANDARD.toArray(String[]::new));
    }

    /** Builds a board from eight rows, rank 8 first. Each letter becomes one shared piece object. */
    public static Board parse(String... rows) {
        Objects.requireNonNull(rows, "rows");
        if (rows.length != SIZE) {
            throw new IllegalArgumentException("A board has 8 rows, got " + rows.length);
        }
        Board board = new Board();
        Map<Character, Piece> shared = new HashMap<>(); // pieces know no square, so one object per letter
        for (int row = 0; row < SIZE; row++) {
            String line = Objects.requireNonNull(rows[row], "row");
            if (line.length() != SIZE) {
                throw new IllegalArgumentException("Row " + (row + 1) + " needs 8 squares, got \"" + line + "\"");
            }
            for (int file = 0; file < SIZE; file++) {
                char letter = line.charAt(file);
                if (letter != EMPTY) {
                    board.place(new Position(file, SIZE - 1 - row), shared.computeIfAbsent(letter, Board::pieceFor));
                }
            }
        }
        return board;
    }

    public Optional<Piece> pieceAt(Position position) {
        Objects.requireNonNull(position, "position");
        return Optional.ofNullable(squares[position.file()][position.rank()]);
    }

    /** Puts the piece on the square, replacing whatever stood there. */
    public void place(Position position, Piece piece) {
        Objects.requireNonNull(position, "position");
        squares[position.file()][position.rank()] = Objects.requireNonNull(piece, "piece");
    }

    /** Takes the piece off the square and returns it, or empty when the square was already empty. */
    public Optional<Piece> remove(Position position) {
        Optional<Piece> piece = pieceAt(position);
        squares[position.file()][position.rank()] = null;
        return piece;
    }

    /** Every piece of one color, keyed by its square, file by file from a1 to h8. */
    public Map<Position, Piece> pieces(Color color) {
        Objects.requireNonNull(color, "color");
        Map<Position, Piece> pieces = new LinkedHashMap<>();
        for (int file = 0; file < SIZE; file++) {
            for (int rank = 0; rank < SIZE; rank++) {
                Piece piece = squares[file][rank];
                if (piece != null && piece.color() == color) {
                    pieces.put(new Position(file, rank), piece);
                }
            }
        }
        return Collections.unmodifiableMap(pieces);
    }

    /** A separate board with the same pieces on the same squares, for trying out a move. */
    public Board copy() {
        Board copy = new Board();
        for (int file = 0; file < SIZE; file++) {
            copy.squares[file] = squares[file].clone();
        }
        return copy;
    }

    /** The board as eight rows of letters, rank 8 first, in the format parse reads. */
    public List<String> rows() {
        List<String> rows = new ArrayList<>();
        for (int rank = SIZE - 1; rank >= 0; rank--) {
            StringBuilder row = new StringBuilder();
            for (int file = 0; file < SIZE; file++) {
                Piece piece = squares[file][rank];
                row.append(piece == null ? EMPTY : piece.symbol());
            }
            rows.add(row.toString());
        }
        return List.copyOf(rows);
    }

    private static Piece pieceFor(char letter) {
        Color color = Character.isUpperCase(letter) ? Color.WHITE : Color.BLACK;
        return switch (Character.toUpperCase(letter)) {
            case 'K' -> new King(color);
            case 'Q' -> new Queen(color);
            case 'R' -> new Rook(color);
            case 'B' -> new Bishop(color);
            case 'N' -> new Knight(color);
            case 'P' -> new Pawn(color);
            default -> throw new IllegalArgumentException("Unknown piece letter '" + letter + "'");
        };
    }
}
