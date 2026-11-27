package snakeandladder.model;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import snakeandladder.cell.Cell;

/** The classic board of 100 cells, with snakes that slide a token down and ladders that carry it up. */
public final class Board {
    private static final int CELLS = 100;

    private final Map<Integer, Integer> jumpEndByStart = new HashMap<>();

    /** Snakes map each head to its tail, and ladders map each bottom to its top. */
    public Board(Map<Integer, Integer> snakes, Map<Integer, Integer> ladders) {
        Objects.requireNonNull(snakes, "snakes").forEach((head, tail) -> {
            if (tail >= head) {
                throw new IllegalArgumentException("A snake must go down, but " + head + " leads to " + tail);
            }
            addJump(head, tail);
        });
        Objects.requireNonNull(ladders, "ladders").forEach((bottom, top) -> {
            if (top <= bottom) {
                throw new IllegalArgumentException("A ladder must go up, but " + bottom + " leads to " + top);
            }
            addJump(bottom, top);
        });
    }

    /** The number of the last cell, which wins. */
    public int size() {
        return CELLS;
    }

    /** Where a token that lands on this cell ends up: a snake's tail, a ladder's top, or the same cell. */
    public int destinationFrom(int landedOn) {
        return jumpEndByStart.getOrDefault(landedOn, landedOn);
    }

    /** Part 2: starts a board with the given number of cells. */
    public static Builder builder(int size) {
        throw new UnsupportedOperationException("Part 2: start a builder for a board of this size");
    }

    /** Part 2: builds a board of any size, one special cell at a time. */
    public static final class Builder {
        private Builder() {
        }

        /** Adds a snake from its head down to its tail. */
        public Builder snake(int head, int tail) {
            throw new UnsupportedOperationException("Part 2: add a snake, which must go down");
        }

        /** Adds a ladder from its bottom up to its top. */
        public Builder ladder(int bottom, int top) {
            throw new UnsupportedOperationException("Part 2: add a ladder, which must go up");
        }

        /** Puts any special cell on a position. */
        public Builder place(int position, Cell cell) {
            throw new UnsupportedOperationException("Part 2: put the cell on the position, one cell per position");
        }

        /** The finished board. */
        public Board build() {
            throw new UnsupportedOperationException("Part 2: check every cell and build the board");
        }
    }

    private void addJump(int start, int end) {
        if (start < 1 || start >= CELLS) {
            throw new IllegalArgumentException("A snake or ladder must start between 1 and " + (CELLS - 1) + ", got " + start);
        }
        if (end < 1 || end > CELLS) {
            throw new IllegalArgumentException("A snake or ladder must end between 1 and " + CELLS + ", got " + end);
        }
        if (jumpEndByStart.putIfAbsent(start, end) != null) {
            throw new IllegalArgumentException("Cell " + start + " already has a snake or a ladder");
        }
    }
}
