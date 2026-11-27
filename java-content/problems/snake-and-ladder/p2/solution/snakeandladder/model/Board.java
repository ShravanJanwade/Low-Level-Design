package snakeandladder.model;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import snakeandladder.cell.Cell;
import snakeandladder.cell.Ladder;
import snakeandladder.cell.Snake;

/** A board of any size whose special cells (snakes, ladders, or any other Cell) decide where a token ends up. */
public final class Board {
    private static final int CLASSIC_SIZE = 100;
    private static final int MIN_SIZE = 10;

    private final int size;
    private final Map<Integer, Cell> cellByPosition;

    /** The classic board of part 1: snakes map each head to its tail, and ladders map each bottom to its top. */
    public Board(Map<Integer, Integer> snakes, Map<Integer, Integer> ladders) {
        this(classic(snakes, ladders));
    }

    private Board(Builder builder) {
        this.size = builder.size;
        this.cellByPosition = Map.copyOf(builder.cellByPosition);
        cellByPosition.forEach(this::requireDestinationOnBoard);
    }

    /** Starts a board with the given number of cells. */
    public static Builder builder(int size) {
        return new Builder(size);
    }

    /** The number of the last cell, which wins. */
    public int size() {
        return size;
    }

    /** Where a token that lands on this cell ends up: whatever its special cell says, or the same cell. */
    public int destinationFrom(int landedOn) {
        Cell cell = cellByPosition.get(landedOn);
        return cell == null ? landedOn : cell.destination(landedOn);
    }

    private void requireDestinationOnBoard(int position, Cell cell) {
        int destination = cell.destination(position);
        if (destination < 0 || destination > size) {
            throw new IllegalArgumentException("The cell on " + position + " sends a token to " + destination + ", off the board");
        }
    }

    private static Builder classic(Map<Integer, Integer> snakes, Map<Integer, Integer> ladders) {
        Builder builder = new Builder(CLASSIC_SIZE);
        Objects.requireNonNull(snakes, "snakes").forEach(builder::snake);
        Objects.requireNonNull(ladders, "ladders").forEach(builder::ladder);
        return builder;
    }

    /** Builds a board of any size, one special cell at a time. */
    public static final class Builder {
        private final int size;
        private final Map<Integer, Cell> cellByPosition = new HashMap<>();

        private Builder(int size) {
            if (size < MIN_SIZE) {
                throw new IllegalArgumentException("A board needs at least " + MIN_SIZE + " cells, got " + size);
            }
            this.size = size;
        }

        /** Adds a snake from its head down to its tail. */
        public Builder snake(int head, int tail) {
            if (tail >= head) {
                throw new IllegalArgumentException("A snake must go down, but " + head + " leads to " + tail);
            }
            return place(head, new Snake(tail));
        }

        /** Adds a ladder from its bottom up to its top. */
        public Builder ladder(int bottom, int top) {
            if (top <= bottom) {
                throw new IllegalArgumentException("A ladder must go up, but " + bottom + " leads to " + top);
            }
            return place(bottom, new Ladder(top));
        }

        /** Puts any special cell on a position between the start and the last cell. */
        public Builder place(int position, Cell cell) {
            Objects.requireNonNull(cell, "cell");
            if (position < 1 || position >= size) {
                throw new IllegalArgumentException("Special cells go from 1 to " + (size - 1) + ", got " + position);
            }
            if (cellByPosition.putIfAbsent(position, cell) != null) {
                throw new IllegalArgumentException("Cell " + position + " already has a special cell");
            }
            return this;
        }

        /** The finished board; refuses any cell that would send a token off it. */
        public Board build() {
            return new Board(this);
        }
    }
}
