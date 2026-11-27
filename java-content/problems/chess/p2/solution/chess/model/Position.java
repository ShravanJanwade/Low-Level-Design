package chess.model;

import java.util.Objects;
import java.util.Optional;

/** A square such as e4: a file from a to h and a rank from 1 to 8, stored as numbers from 0 to 7. */
public record Position(int file, int rank) {
    public Position {
        if (!onBoard(file, rank)) {
            throw new IllegalArgumentException("No square at file " + file + ", rank " + rank);
        }
    }

    /** Reads a square written as a letter and a digit, such as "e4". */
    public static Position of(String square) {
        Objects.requireNonNull(square, "square");
        if (square.length() != 2) {
            throw new IllegalArgumentException("A square is a file and a rank, such as e4, got \"" + square + "\"");
        }
        int file = square.charAt(0) - 'a';
        int rank = square.charAt(1) - '1';
        if (!onBoard(file, rank)) {
            throw new IllegalArgumentException("There is no square called \"" + square + "\"");
        }
        return new Position(file, rank);
    }

    /** The square this many files to the right and ranks up, or empty past the edge of the board. */
    public Optional<Position> offset(int files, int ranks) {
        int newFile = file + files;
        int newRank = rank + ranks;
        return onBoard(newFile, newRank) ? Optional.of(new Position(newFile, newRank)) : Optional.empty();
    }

    @Override
    public String toString() {
        return String.valueOf((char) ('a' + file)) + (char) ('1' + rank);
    }

    private static boolean onBoard(int file, int rank) {
        return file >= 0 && file < Board.SIZE && rank >= 0 && rank < Board.SIZE;
    }
}
